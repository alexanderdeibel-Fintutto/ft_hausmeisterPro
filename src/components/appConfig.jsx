// Zentrale App-Konfiguration für HausmeisterPro
export const APP_CONFIG = {
  appId: 'hausmeisterpro',
  appName: 'HausmeisterPro',
  
  // Kommunikations-Einstellungen
  messaging: {
    appId: 'hausmeisterpro',
    userType: 'caretaker',
    features: {
      directMessages: true,
      taskComments: true,
      documentDiscussions: true,
      groupChats: false,
      broadcasts: false
    }
  },
  
  // Feature-Flags
  features: {
    offlineMode: true,
    voiceCommands: true,
    gpsTracking: true,
    crossAppMessaging: true
  }
};