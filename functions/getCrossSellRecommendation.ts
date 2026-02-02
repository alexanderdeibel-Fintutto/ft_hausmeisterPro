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
      event_type,
      event_data,
      current_page,
      app_source = 'hausmeisterpro',
      force_check = false
    } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');

    // Letzte Cross-Sells prüfen
    const recentResponse = await fetch(
      `${supabaseUrl}/rest/v1/cross_sell_events?user_id=eq.${user.id}&order=shown_at.desc&limit=10`,
      {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      }
    );
    const recentCrossSells = await recentResponse.json();

    // Kürzlich dismissed?
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const recentlyDismissed = recentCrossSells?.some(cs => 
      cs.dismissed && cs.shown_at > weekAgo
    );

    if (recentlyDismissed && !force_check) {
      return Response.json({ show_recommendation: false, reason: 'recently_dismissed' });
    }

    // Regel-basierte Schnell-Checks
    if (event_type === 'limit_reached') {
      const recommendation = generateLimitReachedRecommendation(
        app_source, 
        event_data?.current_tier || 'free',
        event_data?.limit_type
      );
      
      if (recommendation.show_recommendation) {
        const eventId = await saveEvent(supabaseUrl, supabaseKey, user, recommendation, event_type, current_page);
        return Response.json({ ...recommendation, event_id: eventId });
      }
    }

    if (event_type === 'feature_blocked') {
      const recommendation = generateFeatureBlockedRecommendation(
        app_source,
        event_data?.feature
      );
      
      if (recommendation.show_recommendation) {
        const eventId = await saveEvent(supabaseUrl, supabaseKey, user, recommendation, event_type, current_page);
        return Response.json({ ...recommendation, event_id: eventId });
      }
    }

    // Claude für komplexe Entscheidungen
    const anthropic = new Anthropic({
      apiKey: Deno.env.get('ANTHROPIC_API_KEY')
    });

    const systemPrompt = `Du bist die FinTuttO Cross-Sell Engine. Analysiere Nutzerverhalten und empfehle passende Upgrades.

Antworte IMMER mit JSON in diesem Format:
{
  "show_recommendation": true/false,
  "recommendation": {
    "type": "upgrade"|"addon"|"cross_app",
    "target": {"app": "...", "tier": "..."},
    "priority": "high"|"medium"|"low",
    "confidence": 0.0-1.0
  },
  "messaging": {
    "headline": "...",
    "body": "...",
    "cta_text": "...",
    "cta_url": "...",
    "icon": "emoji"
  },
  "timing": {
    "show_immediately": true/false
  },
  "placement": {
    "location": "modal"|"banner"|"toast"
  }
}`;

    const userContext = {
      event_type,
      event_data,
      current_page,
      current_app: app_source,
      recent_interactions: recentCrossSells?.slice(0, 3)
    };

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{
        role: "user",
        content: `Analysiere: ${JSON.stringify(userContext)}`
      }]
    });

    const textContent = response.content.find(c => c.type === 'text')?.text || '{}';
    const aiResult = JSON.parse(textContent);

    if (!aiResult.show_recommendation) {
      return Response.json({ show_recommendation: false });
    }

    const eventId = await saveEvent(supabaseUrl, supabaseKey, user, aiResult, event_type, current_page);

    return Response.json({
      ...aiResult,
      event_id: eventId,
      tracking: {
        click_url: `/api/cross-sell/click/${eventId}`,
        dismiss_url: `/api/cross-sell/dismiss/${eventId}`
      }
    });

  } catch (error) {
    console.error('CrossSell Error:', error);
    return Response.json({ show_recommendation: false, error: error.message }, { status: 500 });
  }
});

async function saveEvent(supabaseUrl, supabaseKey, user, recommendation, triggerEvent, triggerPage) {
  const eventData = {
    user_id: user.id,
    org_id: user.org_id,
    recommendation_type: recommendation.recommendation?.type,
    target_app: recommendation.recommendation?.target?.app,
    target_tier: recommendation.recommendation?.target?.tier,
    trigger_event: triggerEvent,
    trigger_page: triggerPage,
    messaging: recommendation.messaging,
    shown_at: new Date().toISOString()
  };

  const response = await fetch(`${supabaseUrl}/rest/v1/cross_sell_events`, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(eventData)
  });

  const result = await response.json();
  return result[0]?.id;
}

function generateLimitReachedRecommendation(app, currentTier, limitType) {
  const upgrades = {
    hausmeisterpro: {
      free: { tier: 'basic', price: '14,90', benefit: 'Unbegrenzte Aufgaben & Gebäude' }
    },
    vermietify: {
      free: { tier: 'basic', price: '9,90', benefit: 'Unbegrenzte Objekte' },
      basic: { tier: 'pro', price: '29,90', benefit: 'DATEV-Export & Automatisierung' }
    }
  };

  const upgrade = upgrades[app]?.[currentTier];
  if (!upgrade) return { show_recommendation: false };

  return {
    show_recommendation: true,
    recommendation: {
      type: 'upgrade',
      target: { app, tier: upgrade.tier },
      priority: 'high',
      confidence: 0.95
    },
    messaging: {
      headline: 'Limit erreicht',
      body: `Mit ${upgrade.tier.charAt(0).toUpperCase() + upgrade.tier.slice(1)} erhältst du ${upgrade.benefit} – für nur ${upgrade.price}€/Monat.`,
      cta_text: `Upgrade auf ${upgrade.tier.charAt(0).toUpperCase() + upgrade.tier.slice(1)}`,
      cta_url: `https://app.hausmeisterpro.de/upgrade?tier=${upgrade.tier}&ref=limit_${limitType}`,
      icon: '🚀'
    },
    timing: { show_immediately: true },
    placement: { location: 'modal' }
  };
}

function generateFeatureBlockedRecommendation(app, feature) {
  const features = {
    'ocr_unlimited': { tier: 'pro', name: 'Unbegrenzte OCR-Scans' },
    'ai_chat_unlimited': { tier: 'pro', name: 'Unbegrenzte KI-Beratung' },
    'advanced_reports': { tier: 'pro', name: 'Erweiterte Reports' }
  };

  const featureInfo = features[feature];
  if (!featureInfo) return { show_recommendation: false };

  return {
    show_recommendation: true,
    recommendation: {
      type: 'upgrade',
      target: { app, tier: featureInfo.tier },
      priority: 'high',
      confidence: 0.9
    },
    messaging: {
      headline: 'Feature freischalten',
      body: `${featureInfo.name} ist ab ${featureInfo.tier.toUpperCase()} verfügbar.`,
      cta_text: `Upgrade auf ${featureInfo.tier.toUpperCase()}`,
      cta_url: `https://app.hausmeisterpro.de/upgrade?tier=${featureInfo.tier}&ref=feature_${feature}`,
      icon: '⭐'
    },
    timing: { show_immediately: true },
    placement: { location: 'modal' }
  };
}