export const APP_ID = 'hausmeisterpro';
export const KI_SERVICE_URL = 'https://aaefocdqgdgexkcrjhks.supabase.co/functions/v1/smart-function';
export const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ';

export async function callKIService({ action, message, conversation_type, user_id, user_tier }) {
  if (!action) return { success: false, error: 'action erforderlich' };

  try {
    const response = await fetch(`${KI_SERVICE_URL}/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ANON_KEY}`,
        'x-app-source': APP_ID,
        'x-user-id': user_id || '',
        'x-user-tier': user_tier || 'free',
      },
      body: JSON.stringify({ 
        message, 
        conversation_type: conversation_type || 'mietrecht' 
      }),
    });

    if (!response.ok) {
      throw new Error(`KI-Service Fehler: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('KI-Service Fehler:', error);
    return { success: false, error: error.message };
  }
}