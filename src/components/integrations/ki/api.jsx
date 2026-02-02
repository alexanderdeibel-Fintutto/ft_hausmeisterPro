import { KI_CONFIG } from './config';

const { SUPABASE_URL, SUPABASE_ANON_KEY, ENDPOINTS, APP_ID, SYSTEM_CONTEXT } = KI_CONFIG;

/**
 * Basis-Fetch mit Auth-Header
 */
async function fetchKI(endpoint, body) {
  const response = await fetch(`${SUPABASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      "X-App-Id": APP_ID
    },
    body: JSON.stringify(body)
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || "KI-Service Fehler");
  }
  
  return response.json();
}

/**
 * Chat mit dem KI-Assistenten
 */
export async function sendChatMessage(message, context = {}, history = []) {
  try {
    const response = await fetchKI(ENDPOINTS.CHAT, {
      message,
      app_source: APP_ID,
      system_context: SYSTEM_CONTEXT,
      context: {
        ...context,
        app_name: KI_CONFIG.APP_NAME,
        timestamp: new Date().toISOString()
      },
      history: history.slice(-10)
    });
    
    return {
      success: true,
      message: response.response || response.message,
      suggestions: response.suggestions || [],
      actions: response.actions || []
    };
  } catch (error) {
    console.error("sendChatMessage error:", error);
    return {
      success: false,
      error: error.message,
      message: "Entschuldigung, ich konnte deine Anfrage nicht verarbeiten. Bitte versuche es erneut."
    };
  }
}

/**
 * Bild/Dokument analysieren
 */
export async function analyzeImage(imageBase64, analysisType = "damage") {
  try {
    const response = await fetchKI(ENDPOINTS.ANALYZE, {
      image: imageBase64,
      analysis_type: analysisType,
      app_source: APP_ID,
      context: {
        possible_types: ["damage", "meter_reading", "before_after", "safety_issue", "maintenance"]
      }
    });
    
    return {
      success: true,
      result: response.result,
      description: response.description,
      recommendations: response.recommendations || [],
      extracted_data: response.extracted_data || {}
    };
  } catch (error) {
    console.error("analyzeImage error:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Kontext-sensitive Hilfe
 */
export async function getContextHelp(pageId, fieldId = null) {
  try {
    const response = await fetchKI(ENDPOINTS.HELP, {
      page_id: pageId,
      field_id: fieldId,
      app_source: APP_ID
    });
    
    return {
      success: true,
      help_text: response.help_text,
      examples: response.examples || [],
      related_topics: response.related_topics || []
    };
  } catch (error) {
    console.error("getContextHelp error:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Aufgaben-spezifische KI-Unterstützung
 */
export async function getTaskAssistance(task, requestType = "general") {
  const prompts = {
    general: `Hilf mir bei dieser Aufgabe: ${task.title}`,
    estimate: `Wie lange dauert diese Arbeit ungefähr und was kostet sie: ${task.title}?`,
    materials: `Welche Materialien und Werkzeuge brauche ich für: ${task.title}?`,
    safety: `Welche Sicherheitsaspekte muss ich bei dieser Arbeit beachten: ${task.title}?`,
    documentation: `Wie sollte ich diese Arbeit dokumentieren: ${task.title}?`
  };
  
  return sendChatMessage(prompts[requestType] || prompts.general, {
    task_id: task.id,
    task_type: task.task_type,
    building: task.building_name,
    priority: task.priority,
    description: task.description
  });
}