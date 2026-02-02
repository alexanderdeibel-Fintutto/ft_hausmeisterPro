import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Anthropic from 'npm:@anthropic-ai/sdk@0.27.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      transactions,
      auto_assign = true,
      learning_mode = true,
      app_source = 'hausmeisterpro'
    } = await req.json();

    const txList = Array.isArray(transactions) ? transactions : [transactions];

    if (txList.length === 0) {
      return Response.json({ error: 'Keine Transaktionen übergeben' }, { status: 400 });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');

    // Gebäude laden
    const buildingsResponse = await fetch(
      `${supabaseUrl}/rest/v1/buildings?org_id=eq.${user.org_id}&select=id,name,street,house_number,postal_code,city`,
      {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      }
    );
    const buildings = await buildingsResponse.json();

    // Mieter laden (vereinfacht - falls Tabelle existiert)
    let tenants = [];
    try {
      const tenantsResponse = await fetch(
        `${supabaseUrl}/rest/v1/tenants?org_id=eq.${user.org_id}&select=id,first_name,last_name,unit_id`,
        {
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
          }
        }
      );
      tenants = await tenantsResponse.json();
    } catch (e) {
      console.log('Tenants table not available');
    }

    // Learning Context
    let learningContext = '';
    if (learning_mode) {
      const bookingsResponse = await fetch(
        `${supabaseUrl}/rest/v1/bookings?org_id=eq.${user.org_id}&is_confirmed=eq.true&order=created_date.desc&limit=100&select=counterparty_name,category,subcategory,building_id`,
        {
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
          }
        }
      );
      const recentBookings = await bookingsResponse.json();
      
      if (recentBookings?.length) {
        const patterns = extractPatterns(recentBookings);
        learningContext = `\n\nBISHERIGE MUSTER:\n${JSON.stringify(patterns, null, 2)}`;
      }
    }

    // Claude API
    const anthropic = new Anthropic({
      apiKey: Deno.env.get('ANTHROPIC_API_KEY')
    });

    const systemPrompt = `Du bist der FinTuttO Buchungsassistent für automatische Kategorisierung von Finanztransaktionen im Immobilienbereich.

AUSGABEFORMAT (JSON Array):
[
  {
    "success": true,
    "transaction_type": "einnahme" | "ausgabe",
    "confidence": 0.0-1.0,
    "categorization": {
      "category": "...",
      "subcategory": "...",
      "is_allocatable": true/false,
      "tax_relevance": {
        "anlage_v_relevant": true/false,
        "anlage_v_line": "...",
        "paragraph_35a": true/false
      }
    },
    "assignment": {
      "matched_building": {"id": "...", "confidence": 0.9},
      "matched_tenant": {"id": "...", "confidence": 0.8}
    }
  }
]

Antworte NUR mit JSON Array.`;

    const contextInfo = `
VERFÜGBARE GEBÄUDE:
${buildings?.map(b => `- ${b.id}: ${b.street} ${b.house_number}, ${b.postal_code} ${b.city}`).join('\n') || 'Keine'}

AKTIVE MIETER:
${tenants?.map(t => `- ${t.id}: ${t.first_name} ${t.last_name}`).join('\n') || 'Keine'}
${learningContext}
`;

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{
        role: "user",
        content: `${contextInfo}\n\nTRANSAKTIONEN:\n${JSON.stringify(txList, null, 2)}`
      }]
    });

    // Parse Response
    let aiResults;
    try {
      const textContent = response.content.find(c => c.type === 'text')?.text || '[]';
      const jsonMatch = textContent.match(/\[[\s\S]*\]/);
      aiResults = JSON.parse(jsonMatch?.[0] || '[]');
    } catch (e) {
      return Response.json({
        success: false,
        error: 'KI-Antwort konnte nicht verarbeitet werden'
      }, { status: 500 });
    }

    // Ergebnisse verarbeiten
    const results = [];
    let autoAssignedCount = 0;
    let needsReviewCount = 0;

    for (let i = 0; i < txList.length; i++) {
      const tx = txList[i];
      const ai = aiResults[i] || {};
      
      const result = {
        transaction: tx,
        categorization: ai.categorization,
        assignment: ai.assignment,
        confidence: ai.confidence || 0,
        needs_review: true,
        auto_assigned: false
      };

      // Auto-Assign wenn aktiviert
      if (auto_assign && ai.confidence >= 0.85 && ai.assignment?.matched_building?.id) {
        const bookingData = {
          org_id: user.org_id,
          building_id: ai.assignment.matched_building.id,
          tenant_id: ai.assignment.matched_tenant?.id,
          
          transaction_date: tx.date || tx.booking_date,
          amount: tx.amount,
          
          counterparty_name: tx.counterparty_name || tx.name,
          reference: tx.reference || tx.purpose,
          
          category: ai.categorization?.category,
          subcategory: ai.categorization?.subcategory,
          is_allocatable: ai.categorization?.is_allocatable,
          
          anlage_v_line: ai.categorization?.tax_relevance?.anlage_v_line,
          is_35a_relevant: ai.categorization?.tax_relevance?.paragraph_35a,
          
          ai_confidence: ai.confidence,
          ai_categorized: true,
          is_confirmed: false
        };

        const bookingResponse = await fetch(`${supabaseUrl}/rest/v1/bookings`, {
          method: 'POST',
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          },
          body: JSON.stringify(bookingData)
        });

        const booking = await bookingResponse.json();
        
        result.booking_id = booking[0]?.id;
        result.auto_assigned = true;
        result.needs_review = false;
        autoAssignedCount++;
      } else {
        needsReviewCount++;
      }

      results.push(result);
    }

    // Cross-Sell
    let crossSell = null;
    
    if (txList.length > 10) {
      crossSell = {
        type: 'addon',
        message: '🏦 Mit der Banking-Integration werden Transaktionen automatisch importiert - kein manuelles Eintippen mehr.',
        cta: 'Banking verbinden',
        url: 'https://app.hausmeisterpro.de/settings/banking?ref=booking_bulk',
        priority: 'high'
      };
    }

    const has35a = results.some(r => r.categorization?.tax_relevance?.paragraph_35a);
    if (has35a) {
      crossSell = {
        type: 'info',
        message: '💰 Du hast §35a-fähige Ausgaben! Diese sind steuerlich absetzbar.',
        cta: 'Mehr erfahren',
        url: 'https://app.hausmeisterpro.de/tax-benefits?ref=booking_35a',
        priority: 'high'
      };
    }

    return Response.json({
      success: true,
      
      summary: {
        total: txList.length,
        auto_assigned: autoAssignedCount,
        needs_review: needsReviewCount,
        einnahmen: results.filter(r => r.transaction?.amount > 0).length,
        ausgaben: results.filter(r => r.transaction?.amount < 0).length
      },
      
      results: results,
      cross_sell: crossSell,
      
      stats: {
        confidence_avg: results.reduce((a, r) => a + (r.confidence || 0), 0) / results.length,
        tax_relevant: results.filter(r => r.categorization?.tax_relevance?.anlage_v_relevant).length
      }
    });

  } catch (error) {
    console.error('Categorization Error:', error);
    return Response.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
});

function extractPatterns(bookings) {
  const patterns = {};
  
  for (const b of bookings) {
    const key = b.counterparty_name;
    if (!key) continue;
    
    if (!patterns[key]) {
      patterns[key] = {
        name: b.counterparty_name,
        category: b.category,
        subcategory: b.subcategory,
        building_id: b.building_id,
        count: 0
      };
    }
    patterns[key].count++;
  }
  
  return Object.values(patterns).filter(p => p.count >= 2);
}