import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { BookOpen, Search, ChevronDown, HelpCircle } from 'lucide-react';

const KNOWLEDGE_BASE = [
  {
    category: 'Anfragen einreichen',
    articles: [
      {
        title: 'Wie reiche ich eine Wartungsanfrage ein?',
        content: `
          1. Gehen Sie zum Tab "Anfragen" im Mieterwartungsportal
          2. Klicken Sie auf "Neue Anfrage"
          3. Wählen Sie die Kategorie des Problems (z.B. Heizung, Wasser)
          4. Beschreiben Sie das Problem im Detail
          5. Laden Sie optional Fotos zur Dokumentation hoch
          6. Wählen Sie die Dringlichkeit
          7. Klicken Sie "Anfrage senden"
          
          Der Hausmeister wird Ihre Anfrage erhalten und kann bei Rückfragen über Nachrichten mit Ihnen Kontakt aufnehmen.
        `
      },
      {
        title: 'Welche Informationen sollte ich in meiner Anfrage enthalten?',
        content: `
          Für eine schnelle Bearbeitung sollten Sie folgende Informationen angeben:
          
          • Genaue Problembeschreibung (was funktioniert nicht)
          • Wann das Problem aufgetreten ist
          • Wann es zuletzt funktioniert hat (falls zutreffend)
          • Bereits unternommene Maßnahmen
          • Fotos des Problems (besonders hilfreich)
          • Ihre Erreichbarkeit
          
          Je detaillierter Ihre Beschreibung, desto schneller kann der Hausmeister das Problem beheben.
        `
      },
      {
        title: 'Kann ich Fotos zu meiner Anfrage hinzufügen?',
        content: `
          Ja! Fotos sind sehr hilfreich. So laden Sie Fotos hoch:
          
          1. Füllen Sie das Formular aus
          2. Scrollen Sie zum Bereich "Fotos hochladen"
          3. Klicken Sie auf das Upload-Feld oder ziehen Sie Fotos dort hin
          4. Sie können mehrere Fotos gleichzeitig hochladen
          5. Jedes Foto wird angezeigt - Sie können es löschen, wenn nötig
          
          Tipps für gute Fotos:
          • Gute Beleuchtung verwenden
          • Das gesamte Problem im Bild zeigen
          • Nahaufnahmen für Details machen
          • Von verschiedenen Winkeln fotografieren
        `
      },
      {
        title: 'Was bedeutet die Dringlichkeitsstufe?',
        content: `
          Wählen Sie die passende Dringlichkeit:
          
          🔵 Niedrig: Problem beeinträchtigt Sie nicht wesentlich, keine Eile erforderlich
          
          ⚪ Normal: Normales Wartungsproblem, sollte zeitnah behoben werden
          
          🟠 Hoch: Problem beeinträchtigt Ihre tägliche Nutzung erheblich
          
          🔴 Notfall: Sicherheitsrisiko, Wasserschaden, Stromausfall oder ähnliches
          
          Notfall-Anfragen werden mit höchster Priorität bearbeitet!
        `
      }
    ]
  },
  {
    category: 'Status & Updates',
    articles: [
      {
        title: 'Wie kann ich den Status meiner Anfrage verfolgen?',
        content: `
          Sie können den Status Ihrer Anfrage im Tab "Aufgaben" verfolgen:
          
          🔵 Offen: Anfrage eingereicht, Hausmeister hat sie noch nicht bearbeitet
          
          ⏱️ In Arbeit: Der Hausmeister arbeitet aktiv an dem Problem
          
          ✅ Erledigt: Problem behoben, Details im Tab "Nachrichten"
          
          Sie erhalten auch Push-Benachrichtigungen bei Status-Änderungen (falls aktiviert).
        `
      },
      {
        title: 'Wie kann ich mit dem Hausmeister kommunizieren?',
        content: `
          Verwenden Sie den Tab "Nachrichten" im Portal:
          
          1. Gehen Sie zum Tab "Nachrichten"
          2. Geben Sie Ihre Nachricht ein
          3. Klicken Sie "Senden"
          
          Der Hausmeister erhält eine Benachrichtigung und antwortet zeitnah. Sie können:
          • Rückfragen zum Problem stellen
          • Der Arbeit folgen
          • Nach Abschluss Feedback geben
          
          Alle Nachrichten sind chronologisch sortiert für einfache Nachverfolgung.
        `
      },
      {
        title: 'Werde ich benachrichtigt, wenn meine Anfrage bearbeitet wird?',
        content: `
          Ja! Sie können Push-Benachrichtigungen aktivieren:
          
          1. Gehen Sie zu Ihren Einstellungen
          2. Aktivieren Sie "Task-Status Updates"
          3. Wählen Sie Ihre bevorzugten Benachrichtigungskanäle
          
          Sie erhalten Benachrichtigungen für:
          • Status-Änderungen
          • Neue Nachrichten vom Hausmeister
          • Geschätzte Fertigstellungszeiten
          • Abschluss der Arbeit
        `
      }
    ]
  },
  {
    category: 'Häufige Probleme',
    articles: [
      {
        title: 'Heizung funktioniert nicht - Was soll ich tun?',
        content: `
          Bevor Sie den Hausmeister kontaktieren, versuchen Sie:
          
          ✓ Thermostat prüfen - ist die gewünschte Temperatur eingestellt?
          ✓ Ventile öffnen - sind alle Heizventile vollständig geöffnet?
          ✓ Blockierung prüfen - sind Heizkörper verstellt oder blockiert?
          ✓ Strom prüfen - ist die Heizung an Strom angeschlossen?
          
          Wenn das nicht hilft:
          1. Reichen Sie eine Anfrage mit Kategorie "Heizung" ein
          2. Beschreiben Sie die genaue Situation
          3. Fügen Sie ein Foto des Thermostats hinzu
          4. Markieren Sie als "Hoch" oder "Notfall", falls kalt
          
          Der Hausmeister wird prioritär reagieren, besonders bei Kälte.
        `
      },
      {
        title: 'Wasserproblem - Leck oder Wasserfluss?',
        content: `
          Für Wasserlecks (NOTFALL):
          
          1. ⚠️ HAUPTWASSERHAHN AUSSCHALTEN (normalerweise unter der Spüle oder im Keller)
          2. Trocknen Sie das Wasser auf
          3. Reichen Sie SOFORT eine Notfall-Anfrage ein
          4. Machen Sie Fotos des Lecks
          5. Kontaktieren Sie den Hausmeister telefonisch, falls verfügbar
          
          Für niedriger Wasserdruck:
          1. Prüfen Sie alle Wasserhähne - funktioniert das Wasser überall?
          2. Falls nicht überall: lokales Problem in der Wohnung
          3. Falls überall: informieren Sie den Hausmeister
          4. Reichen Sie eine normale Anfrage mit Kategorie "Wasser" ein
        `
      },
      {
        title: 'Elektrikproblem - Welche Schritte sind sicher?',
        content: `
          WICHTIG: Sicherheit zuerst!
          
          Sichere Schritte:
          ✓ Schalter aus- und wieder einschalten
          ✓ Andere Geräte testen, um das Problem zu isolieren
          ✓ Auslöser (Sicherungen) prüfen
          
          NICHT versuchen:
          ✗ Stecker in beschädigte Steckdose einstecken
          ✗ Beschädigte Kabel anfassen
          ✗ Sicherungen selbst wechseln
          ✗ An Leitungen herumwerkeln
          
          Bei Elektroproblemen:
          1. Schalter ausschalten, wenn möglich sicher
          2. Reichen Sie eine Notfall-Anfrage ein
          3. Beschreiben Sie genau: Welcher Schalter/Bereich?
          4. Der Hausmeister ist Fachperson und wird helfen
        `
      }
    ]
  },
  {
    category: 'Regeln & Richtlinien',
    articles: [
      {
        title: 'Wann sollte ich Notfall oder Hoch als Dringlichkeit wählen?',
        content: `
          Wählen Sie "NOTFALL" nur für:
          • Sicherheitsrisiken (Feuer, Stromschlag)
          • Wasserschäden/große Lecks
          • Keine Heizung bei Frost
          • Stromausfall in der Wohnung
          • Gasgeruch
          
          Wählen Sie "HOCH" für:
          • Probleme, die Ihre tägliche Nutzung beeinträchtigen
          • Defekte Toilette/Badezimmer
          • Türschlösser, die nicht funktionieren
          • Starke Undichtheiten
          
          Korrekte Klassifizierung hilft dem Hausmeister, Prioritäten zu setzen!
        `
      },
      {
        title: 'Wann kann ich keine Anfrage einreichen?',
        content: `
          Der Hausmeister ist normalerweise nicht zuständig für:
          
          ✗ Persönliche Gegenstände, die Sie selbst verursacht haben
          ✗ Renovierungen oder Dekorationen (genehmigung erforderlich)
          ✗ Nachbarschaftsprobleme (Kontaktieren Sie die Verwaltung)
          ✗ Großreparaturen (müssen geplant werden)
          
          Bei Unsicherheit: Fragen Sie einfach! Der Hausmeister wird Sie informieren,
          ob das Problem von ihm bearbeitet werden kann.
        `
      },
      {
        title: 'Wie lange dauert die Bearbeitung?',
        content: `
          Typische Bearbeitungszeiten:
          
          🔴 NOTFALL: Innerhalb von 1-2 Stunden (sofort verfügbar)
          🟠 HOCH: Innerhalb von 1-2 Tagen
          ⚪ NORMAL: Innerhalb von 3-5 Tagen
          🔵 NIEDRIG: Innerhalb von 1-2 Wochen
          
          Diese Zeiten sind Richtlinien und können abhängig von:
          • Verfügbarkeit des Hausmeisters
          • Komplexität des Problems
          • Verfügbarkeit von Ersatzteilen
          • Andere dringende Anfragen
          
          Sie sehen den aktuellen Status jederzeit im Portal.
        `
      }
    ]
  }
];

export default function TenantKnowledgeBase() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedArticle, setExpandedArticle] = useState(null);

  const filteredContent = KNOWLEDGE_BASE.map(category => ({
    ...category,
    articles: category.articles.filter(
      article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.articles.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 pb-20">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-blue-600" />
            Wissensdatenbank
          </h1>
          <p className="text-gray-600 mt-2">
            Häufig gestellte Fragen und Anleitungen für das Mieterwartungsportal
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Nach Themen suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-3 text-base"
          />
        </div>

        {/* Content */}
        {filteredContent.length === 0 ? (
          <Card className="p-8 text-center border-gray-200">
            <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600">Keine Ergebnisse gefunden</p>
            <p className="text-sm text-gray-500 mt-1">
              Versuchen Sie einen anderen Suchbegriff
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredContent.map((category, catIdx) => (
              <div key={catIdx} className="space-y-3">
                {/* Category Header */}
                <div className="flex items-center gap-2 px-2">
                  <Badge className="bg-blue-100 text-blue-800 text-sm">
                    {category.category}
                  </Badge>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* Articles */}
                <div className="space-y-2">
                  {category.articles.map((article, artIdx) => {
                    const articleId = `${catIdx}-${artIdx}`;
                    const isExpanded = expandedArticle === articleId;

                    return (
                      <Card
                        key={articleId}
                        className="overflow-hidden border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <button
                          onClick={() =>
                            setExpandedArticle(isExpanded ? null : articleId)
                          }
                          className="w-full p-4 flex items-center gap-3 text-left hover:bg-gray-50 transition-colors"
                        >
                          <ChevronDown
                            className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {article.title}
                            </h3>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-4 pb-4 pt-0 border-t border-gray-200">
                            <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap">
                              {article.content}
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>Fragen nicht beantwortet?</strong> Kontaktieren Sie den Hausmeister über
            das Nachrichtenportal oder reichen Sie eine Anfrage ein.
          </p>
        </Card>
      </div>
    </div>
  );
}