import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, CheckCircle, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function SmartRecommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      const user = await base44.auth.me();
      const result = await base44.functions.invoke('generateSmartRecommendations', {
        userId: user.id
      });

      setRecommendations(result.data.recommendations || []);
    } catch (err) {
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const acceptRecommation = async (rec) => {
    try {
      await base44.functions.invoke('executeRecommendation', {
        recommendationId: rec.id,
        action: rec.action
      });
      toast.success('Empfehlung umgesetzt!');
      setRecommendations(recommendations.filter(r => r.id !== rec.id));
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  if (loading) return null;
  if (recommendations.length === 0) return null;

  return (
    <div className="space-y-3">
      {recommendations.map((rec, i) => (
        <Card key={i} className="border-blue-200 bg-blue-50">
          <CardContent className="pt-4">
            <div className="flex gap-3">
              <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{rec.title}</p>
                <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                <Button
                  size="sm"
                  onClick={() => acceptRecommation(rec)}
                  className="mt-2 bg-blue-600"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Umsetzen
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}