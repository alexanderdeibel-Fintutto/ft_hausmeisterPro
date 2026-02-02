import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThumbsUp, ThumbsDown, Trash2, Save, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function MietrechtFAQGenerator() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedFaqs, setSavedFaqs] = useState([]);

  useEffect(() => {
    loadSavedFAQs();
  }, []);

  const loadSavedFAQs = async () => {
    try {
      const user = await base44.auth.me();
      const data = await base44.entities.MietrechtFAQ.filter({
        user_id: user.id,
        is_published: true
      }, '-created_date', 100);
      setSavedFaqs(data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const handleGenerateFAQ = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('generateFAQ');
      setFaqs(response.data?.faq_items || []);
      toast.success('FAQ generiert');
    } catch (err) {
      console.error('Error:', err);
      toast.error('Fehler beim Generieren');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFAQ = async (faq) => {
    try {
      const user = await base44.auth.me();
      await base44.entities.MietrechtFAQ.create({
        user_id: user.id,
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        frequency: faq.frequency,
        source_conversation_ids: faq.source_conversation_ids,
        is_published: true
      });
      await loadSavedFAQs();
      toast.success('FAQ gespeichert');
    } catch (err) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleDeleteFAQ = async (faqId) => {
    if (!window.confirm('FAQ löschen?')) return;

    try {
      await base44.entities.MietrechtFAQ.delete(faqId);
      await loadSavedFAQs();
      toast.success('FAQ gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleVote = async (faqId, helpful) => {
    try {
      const faq = savedFaqs.find(f => f.id === faqId);
      if (!faq) return;

      await base44.entities.MietrechtFAQ.update(faqId, {
        helpful_count: helpful ? (faq.helpful_count || 0) + 1 : faq.helpful_count,
        not_helpful_count: !helpful ? (faq.not_helpful_count || 0) + 1 : faq.not_helpful_count
      });
      await loadSavedFAQs();
      toast.success('Danke für dein Feedback!');
    } catch (err) {
      toast.error('Fehler');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">FAQ Generator</h1>
          <p className="text-gray-600 mt-1">Erstelle automatisch FAQ aus deinen Fragen</p>
        </div>

        {/* Generate Button */}
        <div className="mb-6">
          <Button
            onClick={handleGenerateFAQ}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Generiert...' : 'FAQ generieren'}
          </Button>
        </div>

        {/* Generated FAQs */}
        {faqs.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Vorgeschlagene FAQs</h2>
            <div className="grid gap-4">
              {faqs.map((faq, idx) => (
                <Card key={idx}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base">{faq.question}</CardTitle>
                        <div className="flex gap-2 mt-2">
                          <Badge>{faq.category}</Badge>
                          <Badge variant="outline">{faq.frequency}x gefragt</Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{faq.answer}</p>
                    <Button
                      onClick={() => handleSaveFAQ(faq)}
                      size="sm"
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Speichern
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Saved FAQs */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Gespeicherte FAQs ({savedFaqs.length})</h2>
          <div className="grid gap-4">
            {savedFaqs.map(faq => (
              <Card key={faq.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{faq.question}</CardTitle>
                      <div className="flex gap-2 mt-2">
                        <Badge>{faq.category}</Badge>
                        <Badge variant="outline">{faq.frequency}x gefragt</Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteFAQ(faq.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4">{faq.answer}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVote(faq.id, true)}
                      >
                        <ThumbsUp className="w-4 h-4 mr-1" />
                        {faq.helpful_count || 0}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVote(faq.id, false)}
                      >
                        <ThumbsDown className="w-4 h-4 mr-1" />
                        {faq.not_helpful_count || 0}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {savedFaqs.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-gray-600">Noch keine FAQs gespeichert</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}