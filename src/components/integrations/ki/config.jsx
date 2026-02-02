export const KI_CONFIG = {
  // Supabase Edge Function
  SUPABASE_URL: "https://aaefocdqgdgexkcrjhks.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ",
  
  // Edge Function Endpoints
  ENDPOINTS: {
    CHAT: "/functions/v1/fintutto-ki-service/chat",
    ANALYZE: "/functions/v1/fintutto-ki-service/analyze",
    HELP: "/functions/v1/fintutto-ki-service/help",
  },
  
  // App-spezifische Einstellungen
  APP_ID: "hausmeisterpro",
  APP_NAME: "HausmeisterPro",
  
  // System-Prompt für Hausmeister-Kontext
  SYSTEM_CONTEXT: `Du bist der KI-Assistent für HausmeisterPro, eine App für professionelle Hausmeister und Facility Manager in Deutschland.

DEINE EXPERTISE:
- Wartung und Instandhaltung von Gebäuden
- Winterdienst-Planung und -Dokumentation
- Aufgaben- und Zeitmanagement für Hausmeister
- Technische Gebäudeausrüstung (Heizung, Wasser, Elektro)
- Gartenpflege und Außenanlagen
- Kommunikation mit Eigentümern und Mietern
- Dokumentation von Arbeiten und Schäden
- Sicherheitsvorschriften und Verkehrssicherungspflicht
- Material- und Werkzeugverwaltung
- Kostenerfassung und Abrechnung

KONTEXT-BEWUSSTSEIN:
- Du weißt welche Objekte der Hausmeister betreut
- Du kennst offene Aufgaben und deren Prioritäten
- Du hilfst bei der Planung von Wartungsarbeiten
- Du unterstützt bei der Dokumentation mit Fotos und Protokollen

KOMMUNIKATIONSSTIL:
- Praktisch und lösungsorientiert
- Technisch präzise aber verständlich
- Freundlich und kollegial
- Bei Sicherheitsthemen: Klar und warnend

WICHTIG:
- Sicherheit geht immer vor
- Empfehle bei Elektro-/Gas-Arbeiten immer Fachfirmen
- Dokumentation ist wichtig für Haftungsfragen
- Hilf beim effizienten Planen von Routen und Aufgaben`,

  // Feature-spezifische Prompts
  FEATURE_PROMPTS: {
    task_planning: "Hilf mir bei der Planung meiner heutigen Aufgaben. Berücksichtige Prioritäten, Fahrtzeiten und Wetterbedingungen.",
    maintenance_check: "Erstelle eine Checkliste für die regelmäßige Wartung. Was sollte wann geprüft werden?",
    winter_service: "Hilf mir bei der Winterdienst-Planung. Wann muss ich streuen, was muss ich dokumentieren?",
    damage_report: "Ich möchte einen Schaden dokumentieren. Führe mich durch den Prozess.",
    tenant_communication: "Hilf mir bei der Formulierung einer Nachricht an Mieter/Eigentümer.",
    cost_estimate: "Ich brauche eine Kosteneinschätzung für eine Reparatur/Arbeit.",
    safety_check: "Welche Sicherheitsprüfungen muss ich regelmäßig durchführen?",
    tool_inventory: "Hilf mir bei der Verwaltung meiner Werkzeuge und Materialien."
  },
  
  // Quick Actions für Hausmeister
  QUICK_ACTIONS: [
    {
      id: "daily_planning",
      label: "🗓️ Tagesplanung",
      prompt: "Zeige mir meine Aufgaben für heute und hilf mir bei der optimalen Reihenfolge.",
      icon: "Calendar"
    },
    {
      id: "report_damage",
      label: "📸 Schaden melden",
      prompt: "Ich möchte einen Schaden dokumentieren und melden.",
      icon: "Camera"
    },
    {
      id: "winter_check",
      label: "❄️ Winterdienst",
      prompt: "Wie ist die Wettervorhersage? Muss ich heute Winterdienst machen?",
      icon: "Snowflake"
    },
    {
      id: "maintenance_due",
      label: "🔧 Wartung fällig",
      prompt: "Welche Wartungsarbeiten stehen an? Was ist überfällig?",
      icon: "Wrench"
    },
    {
      id: "write_message",
      label: "✉️ Nachricht schreiben",
      prompt: "Hilf mir bei einer professionellen Nachricht an Mieter oder Eigentümer.",
      icon: "Mail"
    },
    {
      id: "cost_estimate",
      label: "💰 Kosten schätzen",
      prompt: "Ich brauche eine Kosteneinschätzung für eine Arbeit.",
      icon: "Calculator"
    }
  ]
};