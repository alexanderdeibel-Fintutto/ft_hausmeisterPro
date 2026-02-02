import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { Send, Bot, User, Loader2, Trash2, Lightbulb, Zap, AlertCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AIRateLimitDisplay } from '@/components/AIRateLimitDisplay';
import { AICostDisplay } from '@/components/AICostDisplay';

export default function AIChat() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(null);
    const [aiContext, setAiContext] = useState(null);
    const [persona, setPersona] = useState(null);
    const [budgetExceeded, setBudgetExceeded] = useState(false);
    const [lastCost, setLastCost] = useState(null);
    const [lastSavings, setLastSavings] = useState(null);
    const scrollRef = useRef(null);

    const suggestedQuestions = [
        "Wie oft sollte ich die Heizungsanlage warten?",
        "Was sind die wichtigsten Schritte bei einem Wasserleck?",
        "Wie plane ich eine jährliche Wartungsroutine?",
        "Welche Brandschutzvorschriften muss ich beachten?",
        "Wie kann ich Energiekosten senken?"
    ];

    useEffect(() => {
        // Lade User und AI-Kontext beim Mount
        const initializeChat = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);

                // Lade AI-Kontext
                const { data } = await base44.functions.invoke('loadAIContext', {});
                if (data?.success) {
                    setAiContext(data);

                    // Bestimme Persona basierend auf User-Rolle
                    const userRole = currentUser?.role === 'admin' ? 'hausverwaltung' : 'hausmeister';
                    const userTier = currentUser?.subscription_tier || 'free';
                    const personaType = userRole === 'hausverwaltung' ? 'hausverwaltung' : 
                                       userTier === 'pro' ? 'hausmeister_pro' : 'hausmeister_free';

                    const foundPersona = data.personas?.find(p => p.persona_type === personaType);
                    setPersona(foundPersona);
                }
            } catch (error) {
                console.error('Failed to initialize chat:', error);
            }
        };

        initializeChat();
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (messageText = input) => {
        if (!messageText.trim() || loading || !user || budgetExceeded) return;

        const userMessage = { role: 'user', content: messageText, timestamp: new Date() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            // Prüfe ob Budget überschritten
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const [settings, logs] = await Promise.all([
                base44.entities.AISettings.list(),
                base44.entities.AIUsageLog.filter?.({
                    created_date: { $gte: startOfMonth.toISOString() },
                    feature: { $ne: 'budget_reset' }
                }).catch(() => [])
            ]);

            const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;
            const budget = settings?.[0]?.monthly_budget_eur || 50;

            if (totalCost >= budget) {
                setBudgetExceeded(true);
                const errorMsg = {
                    role: 'assistant',
                    content: `🚨 **Budget erreicht!** Sie haben das monatliche KI-Budget (€${budget}) ausgeschöpft. Bitte kontaktieren Sie den Admin oder warten Sie auf das nächste Monat.\n\n[Zu AI-Einstellungen](${window.location.origin}/AISettings)`,
                    timestamp: new Date(),
                    isError: true
                };
                setMessages(prev => [...prev, errorMsg]);
                setLoading(false);
                return;
            }

            // Prüfe auf Cross-Sell Empfehlungen
            const { data: crossSellData } = await base44.functions.invoke('checkCrossSell', {
                userMessage: messageText
            });

            // Rufe aiChat auf (delegiert zu aiCoreService)
            const { data: aiData } = await base44.functions.invoke('aiChat', {
                message: messageText,
                conversationHistory: messages.filter(m => m.role !== 'assistant' || !m.isError)
            });

            if (!aiData || aiData.error) {
                throw new Error(aiData?.error || 'KI-Service Fehler');
            }

            let responseContent = aiData.response || 'Fehler bei der KI-Antwort';

            // Zeige Kosten
            if (aiData.cost_eur) {
                setLastCost(aiData.cost_eur);
                setLastSavings(aiData.cost_without_cache_eur - aiData.cost_eur);
            }

            // Upgrade-Sensitivität berücksichtigen bei Cross-Sell
            const shouldShowUpgradeHint = 
                (user?.subscription_tier === 'free') && 
                (persona?.upgrade_sensitivity === 'high');

            // Füge Cross-Sell Empfehlung hinzu
            if (crossSellData?.success && crossSellData?.recommendation) {
                const appName = {
                    'ft_calc_nebenkostenabrechnung': 'FinTutto Nebenkostenabrechnung',
                    'ft_mietrecht': 'FinTutto Mietrecht',
                    'core': 'FinTutto Dashboard'
                }[crossSellData.recommendation.toApp] || crossSellData.recommendation.toApp;

                responseContent += `\n\n💡 **Tipp:** ${crossSellData.recommendation.message || `Für diese Aufgabe könnte ${appName} hilfreich sein.`}`;
            }

            // Upgrade-Hinweis basierend auf Persona-Einstellung
            if (shouldShowUpgradeHint && persona?.upgrade_message) {
                responseContent += `\n\n🚀 ${persona.upgrade_message}`;
            }

            const aiMessage = {
                role: 'assistant',
                content: responseContent,
                timestamp: new Date(),
                hasCrossSell: !!crossSellData?.recommendation,
                cost: aiData.cost_eur,
                savings: aiData.cost_without_cache_eur - aiData.cost_eur
            };

            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage = {
                role: 'assistant',
                content: `❌ **Fehler:** ${error.message || 'Ein Fehler ist aufgetreten'}`,
                timestamp: new Date(),
                isError: true
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const clearChat = () => {
        setMessages([]);
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Bot className="w-5 h-5 text-blue-600" />
                            KI-Assistent für Hausmeister
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                            Stellen Sie Fragen zu Wartung, Reparaturen, Planung und mehr
                            {!budgetExceeded && <AIRateLimitDisplay />}
                        </CardDescription>
                    </div>
                    {messages.length > 0 && (
                        <Button variant="outline" size="sm" onClick={clearChat}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Chat leeren
                        </Button>
                    )}
                </div>
                {budgetExceeded && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <div>
                            <strong>Budget überschritten</strong> - KI-Features deaktiviert
                        </div>
                    </div>
                )}
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
                {messages.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center p-6">
                        <div className="text-center max-w-2xl">
                            <Bot className="w-16 h-16 mx-auto mb-4 text-blue-600" />
                            <h3 className="text-xl font-semibold mb-2">Willkommen beim KI-Assistenten</h3>
                            <p className="text-gray-600 mb-6">
                                Ich helfe Ihnen bei allen Fragen rund um Hausmeistertätigkeiten, 
                                Gebäudeverwaltung und Wartungsplanung.
                            </p>
                            
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-700 mb-3">
                                    <Lightbulb className="w-4 h-4 text-yellow-500" />
                                    <span className="font-medium">Vorschläge zum Starten:</span>
                                </div>
                                <div className="grid gap-2">
                                    {suggestedQuestions.map((question, index) => (
                                        <Button
                                            key={index}
                                            variant="outline"
                                            className="text-left justify-start h-auto py-3 px-4"
                                            onClick={() => handleSend(question)}
                                        >
                                            {question}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <ScrollArea className="flex-1 p-6" ref={scrollRef}>
                        <div className="space-y-4">
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={`flex gap-3 ${
                                        message.role === 'user' ? 'justify-end' : 'justify-start'
                                    }`}
                                >
                                    {message.role === 'assistant' && (
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                <Bot className="w-5 h-5 text-blue-600" />
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div
                                       className={`max-w-[70%] rounded-lg p-4 ${
                                           message.role === 'user'
                                               ? 'bg-blue-600 text-white'
                                               : message.isError
                                               ? 'bg-red-50 text-red-900 border border-red-200'
                                               : message.hasCrossSell
                                               ? 'bg-amber-50 text-gray-900 border border-amber-200'
                                               : 'bg-gray-100 text-gray-900'
                                       }`}
                                    >
                                       <p className="whitespace-pre-wrap">{message.content}</p>
                                       <span className="text-xs opacity-70 mt-2 block">
                                           {new Date(message.timestamp).toLocaleTimeString('de-DE', {
                                               hour: '2-digit',
                                               minute: '2-digit'
                                           })}
                                       </span>
                                       {message.role === 'assistant' && message.cost && (
                                           <AICostDisplay 
                                               cost={message.cost} 
                                               savings={message.savings}
                                               savingsPercent={Math.round((message.savings / (message.cost + message.savings)) * 100)}
                                           />
                                       )}
                                    </div>

                                    {message.role === 'user' && (
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                                                <User className="w-5 h-5 text-white" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            
                            {loading && (
                                <div className="flex gap-3 justify-start">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                            <Bot className="w-5 h-5 text-blue-600" />
                                        </div>
                                    </div>
                                    <div className="bg-gray-100 rounded-lg p-4">
                                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                )}

                <div className="border-t p-4">
                    <div className="flex gap-2">
                        <Textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={budgetExceeded ? "Budget erreicht - Chat deaktiviert" : "Stellen Sie Ihre Frage hier..."}
                            className="min-h-[60px] max-h-[120px]"
                            disabled={loading || budgetExceeded}
                        />
                        <Button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || loading || budgetExceeded}
                            size="lg"
                            className="px-6"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                        </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        {budgetExceeded 
                            ? "KI-Features sind deaktiviert"
                            : "Drücken Sie Enter zum Senden, Shift+Enter für eine neue Zeile"
                        }
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}