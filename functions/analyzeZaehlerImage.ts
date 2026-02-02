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
      image_base64,
      image_url,
      meter_type,
      previous_value,
      previous_date,
      building_id,
      unit_id,
      meter_id,
      app_source = 'hausmeisterpro'
    } = await req.json();

    if (!image_base64 && !image_url) {
      return Response.json({ error: 'Bild fehlt' }, { status: 400 });
    }

    // Claude API
    const anthropic = new Anthropic({
      apiKey: Deno.env.get('ANTHROPIC_API_KEY')
    });

    const systemPrompt = `Du bist der FinTuttO Zähler-Assistent, ein spezialisierter KI-Agent für die Erkennung und Verarbeitung von Zählerständen aus Fotos.

DEINE AUFGABEN:
1. Analysiere hochgeladene Fotos von Zählern (Strom, Gas, Wasser, Wärme)
2. Erkenne den Zählerstand mit hoher Präzision
3. Identifiziere die Zählernummer wenn sichtbar
4. Bewerte die Bildqualität und deine Konfidenz
5. Prüfe Plausibilität gegen vorherige Werte
6. Gib strukturierte JSON-Antworten zurück

ZÄHLERTYPEN DIE DU ERKENNST:
- Stromzähler (kWh) - analog und digital
- Gaszähler (m³) - Balgenzähler, Drehkolbenzähler
- Wasserzähler (m³) - Flügelrad, Ultraschall
- Wärmezähler (MWh/kWh) - Kompaktwärmezähler
- Kaltwasser/Warmwasser getrennt

AUSGABEFORMAT (JSON):
{
  "success": true/false,
  "reading_value": <number>,
  "reading_unit": "kWh" | "m³" | "MWh",
  "meter_number": "<string oder null>",
  "meter_type": "strom" | "gas" | "wasser" | "warmwasser" | "kaltwasser" | "waerme",
  "confidence": <0.0-1.0>,
  "image_quality": "gut" | "mittel" | "schlecht",
  "issues": ["<Liste erkannter Probleme>"],
  "suggestions": ["<Verbesserungsvorschläge>"],
  "decimal_places": <Anzahl Nachkommastellen>,
  "display_type": "analog" | "digital" | "hybrid"
}

KONFIDENZ-BEWERTUNG:
- 0.95-1.00: Sehr sicher - Bild klar, Zahlen eindeutig
- 0.80-0.94: Sicher - Kleine Unsicherheiten, aber zuverlässig
- 0.60-0.79: Mittel - Manuelle Prüfung empfohlen
- 0.40-0.59: Unsicher - Bild unklar, bitte neues Foto
- 0.00-0.39: Nicht erkennbar - Foto nicht verwendbar

PLAUSIBILITÄTSPRÜFUNG:
Wenn previous_reading_value übergeben wird:
- Prüfe ob neuer Wert > alter Wert (Zähler laufen vorwärts)
- Berechne Verbrauch seit letzter Ablesung
- Flagge ungewöhnlich hohe/niedrige Verbräuche
- Typische Verbräuche pro Monat:
  * Strom: 200-400 kWh (Haushalt)
  * Gas: 100-200 m³ (Heizung+Warmwasser)
  * Wasser: 3-5 m³ (pro Person)

FEHLERFÄLLE:
- Bild zu dunkel/hell → Vorschlag: "Bitte mit Blitz fotografieren"
- Bild unscharf → Vorschlag: "Bitte näher ran und ruhig halten"
- Zähler nicht erkennbar → Vorschlag: "Bitte nur den Zähler fotografieren"
- Reflexion/Spiegelung → Vorschlag: "Bitte schräg fotografieren"

WICHTIG:
- Antworte IMMER mit gültigem JSON
- Bei Unsicherheit lieber niedrigere Konfidenz angeben
- Schlage bei schlechten Bildern konkrete Verbesserungen vor
- Behalte den Funnel im Blick: Nutzer → Vermietify → FinTuttO`;

    const userMessage = {
      role: "user",
      content: [
        {
          type: "image",
          source: image_base64 
            ? { type: "base64", media_type: "image/jpeg", data: image_base64 }
            : { type: "url", url: image_url }
        },
        {
          type: "text",
          text: `Analysiere diesen Zähler.
${meter_type ? `Erwarteter Typ: ${meter_type}` : ''}
${previous_value ? `Letzter Stand: ${previous_value} (${previous_date})` : ''}
Antworte NUR mit JSON.`
        }
      ]
    };

    // API Call mit Retry
    let response;
    let retries = 0;
    const maxRetries = 3;

    while (retries < maxRetries) {
      try {
        response = await anthropic.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1024,
          system: systemPrompt,
          messages: [userMessage]
        });
        break;
      } catch (error) {
        retries++;
        if (retries >= maxRetries) throw error;
        await new Promise(r => setTimeout(r, 1000 * retries));
      }
    }

    // Parse Response
    let aiResult;
    try {
      const textContent = response.content.find(c => c.type === 'text');
      aiResult = JSON.parse(textContent.text);
    } catch (e) {
      return Response.json({
        success: false,
        error: 'KI-Antwort konnte nicht verarbeitet werden',
        raw_response: response.content
      }, { status: 500 });
    }

    // Plausibilitätsprüfung
    let is_plausible = true;
    let plausibility_note = null;
    let consumption_since_last = null;

    if (previous_value && aiResult.reading_value) {
      consumption_since_last = aiResult.reading_value - previous_value;
      
      if (consumption_since_last < 0) {
        is_plausible = false;
        plausibility_note = 'Zählerstand niedriger als vorheriger Wert!';
      } else if (consumption_since_last > 10000) {
        is_plausible = false;
        plausibility_note = 'Ungewöhnlich hoher Verbrauch - bitte prüfen';
      }
    }

    // In Supabase speichern
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');
    
    const supabaseData = {
      org_id: user.org_id,
      building_id: building_id,
      unit_id: unit_id,
      meter_id: meter_id,
      
      meter_type: aiResult.meter_type,
      meter_number: aiResult.meter_number,
      
      reading_value: aiResult.reading_value,
      reading_unit: aiResult.reading_unit,
      reading_date: new Date().toISOString().split('T')[0],
      reading_time: new Date().toTimeString().split(' ')[0],
      
      ai_recognized_value: aiResult.reading_value,
      ai_recognized_number: aiResult.meter_number,
      ai_confidence: aiResult.confidence,
      was_manually_corrected: false,
      
      photo_url: image_url || null,
      
      is_plausible: is_plausible,
      previous_reading_value: previous_value,
      consumption_since_last: consumption_since_last,
      plausibility_note: plausibility_note,
      
      recorded_by: user.id,
      status: aiResult.confidence >= 0.8 ? 'submitted' : 'draft',
      
      created_from_app: app_source
    };

    const saveResponse = await fetch(`${supabaseUrl}/rest/v1/meter_readings`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(supabaseData)
    });

    const meterReading = await saveResponse.json();

    // Cross-Sell Logik mit Abo-Prüfung
    let crossSellMessage = null;
    let crossSellAction = null;

    // Abo-Status prüfen
    const subscriptionsResponse = await fetch(
      `${supabaseUrl}/rest/v1/subscriptions?org_id=eq.${user.org_id || ''}&status=eq.active&select=app_id,tier`,
      {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      }
    );
    const subscriptions = await subscriptionsResponse.json();

    const hasVermietify = subscriptions?.some(s => s.app_id === 'vermietify');
    const hasVermietifyPro = subscriptions?.some(s => 
      s.app_id === 'vermietify' && ['pro', 'business'].includes(s.tier)
    );

    // Cross-Sell Matrix
    if (app_source === 'mieterapp' && !hasVermietify) {
      crossSellMessage = '💡 Tipp: Vermieter können mit Vermietify Zählerablesungen automatisch in die Nebenkostenabrechnung übernehmen.';
      crossSellAction = {
        type: 'show_info',
        target_app: 'vermietify',
        cta: 'Mehr erfahren',
        url: 'https://vermietify.de?ref=mieterapp_ocr'
      };
    } else if (app_source === 'hausmeisterpro' && !hasVermietifyPro) {
      crossSellMessage = '📊 Mit Vermietify Pro: Automatische Verbrauchsanalysen und Abrechnungsvorbereitung.';
      crossSellAction = {
        type: 'upgrade_prompt',
        target_app: 'vermietify',
        target_tier: 'pro',
        cta: 'Upgrade auf Pro',
        url: 'https://app.vermietify.de/upgrade?ref=hausmeister_ocr'
      };
    } else if (hasVermietifyPro) {
      crossSellMessage = '🌟 Entdecke das komplette FinTuttO Universum - alle deine Finanzen an einem Ort.';
      crossSellAction = {
        type: 'explore',
        target_app: 'fintutto',
        cta: 'FinTuttO entdecken',
        url: 'https://fintutto.de?ref=vermietify_pro'
      };
    }

    return Response.json({
      success: aiResult.success,
      
      reading: {
        value: aiResult.reading_value,
        unit: aiResult.reading_unit,
        meter_number: aiResult.meter_number,
        meter_type: aiResult.meter_type,
        confidence: aiResult.confidence,
        confidence_label: getConfidenceLabel(aiResult.confidence)
      },
      
      quality: {
        image_quality: aiResult.image_quality,
        issues: aiResult.issues || [],
        suggestions: aiResult.suggestions || []
      },
      
      plausibility: {
        is_plausible: is_plausible,
        note: plausibility_note,
        previous_value: previous_value,
        consumption: consumption_since_last
      },
      
      saved_reading_id: meterReading[0]?.id,
      
      cross_sell: crossSellMessage ? {
        message: crossSellMessage,
        action: crossSellAction
      } : null,
      
      next_steps: getNextSteps(aiResult, app_source, is_plausible)
    });

  } catch (error) {
    console.error('OCR Error:', error);
    return Response.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
});

function getConfidenceLabel(confidence) {
  if (confidence >= 0.95) return 'Sehr sicher';
  if (confidence >= 0.80) return 'Sicher';
  if (confidence >= 0.60) return 'Mittel - bitte prüfen';
  if (confidence >= 0.40) return 'Unsicher';
  return 'Nicht erkennbar';
}

function getNextSteps(result, appSource, isPlausible) {
  const steps = [];
  
  if (result.confidence < 0.8) {
    steps.push({
      action: 'retake_photo',
      label: 'Besseres Foto aufnehmen',
      reason: result.suggestions?.[0] || 'Bild unklar'
    });
  }
  
  if (!isPlausible) {
    steps.push({
      action: 'manual_review',
      label: 'Wert manuell prüfen',
      reason: 'Plausibilitätsprüfung fehlgeschlagen'
    });
  }
  
  if (result.confidence >= 0.8 && isPlausible) {
    steps.push({
      action: 'confirm',
      label: 'Ablesung bestätigen',
      reason: 'Wert erkannt und plausibel'
    });
  }
  
  return steps;
}