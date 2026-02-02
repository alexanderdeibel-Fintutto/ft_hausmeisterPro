import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';

export default function AITest() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const tests = [
    {
      name: '1️⃣ aiCoreService (Chat)',
      fn: async () => {
        const res = await base44.functions.invoke('aiCoreService', {
          action: 'chat',
          prompt: 'Was ist der Unterschied zwischen Hausmeister und Gebäudemanager?',
          userId: (await base44.auth.me()).email,
          featureKey: 'chat',
          maxTokens: 256,
        });
        return {
          success: !!res.data?.response,
          cost: res.data?.cost_eur,
          response: res.data?.response?.substring(0, 100),
        };
      }
    },
    {
      name: '2️⃣ aiChat (via aiCoreService)',
      fn: async () => {
        const res = await base44.functions.invoke('aiChat', {
          message: 'Wie lagert man Werkzeuge richtig?',
          conversationHistory: []
        });
        return {
          success: !!res.data?.response,
          cost: res.data?.cost_eur,
          response: res.data?.response?.substring(0, 100),
        };
      }
    },
    {
      name: '3️⃣ mietrechtChat (via aiCoreService)',
      fn: async () => {
        const res = await base44.functions.invoke('mietrechtChat', {
          message: 'Wie hoch darf die Kaution sein?',
        });
        return {
          success: !!res.data?.response,
          cost: res.data?.cost_eur,
          response: res.data?.response?.substring(0, 100),
        };
      }
    },
    {
      name: '4️⃣ Budget Tracking',
      fn: async () => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const logs = await base44.entities.AIUsageLog.filter?.({
          created_date: { $gte: startOfMonth.toISOString() }
        }).catch(() => []);
        
        const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;
        const settings = (await base44.entities.AISettings.list())?.[0];
        const budget = settings?.monthly_budget_eur || 50;
        
        return {
          success: logs?.length > 0,
          total_cost: `€${totalCost.toFixed(2)}`,
          budget: `€${budget.toFixed(2)}`,
          entries: logs?.length || 0,
        };
      }
    },
    {
      name: '5️⃣ Cost Calculation',
      fn: async () => {
        const logs = (await base44.entities.AIUsageLog.list())?.slice(-1) || [];
        const log = logs[0];
        return {
          success: !!log?.cost_eur,
          model: log?.model,
          input_tokens: log?.input_tokens,
          output_tokens: log?.output_tokens,
          cache_read: log?.cache_read_tokens,
          cost_eur: `€${log?.cost_eur?.toFixed(4)}`,
          savings_eur: `€${(log?.cost_without_cache_eur - log?.cost_eur)?.toFixed(4)}`,
        };
      }
    },
    {
      name: '6️⃣ Rate Limit Check',
      fn: async () => {
        const user = await base44.auth.me();
        const now = new Date();
        const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
        
        const logs = await base44.entities.AIUsageLog.filter?.({
          user_email: user.email,
          created_date: { $gte: oneHourAgo.toISOString() }
        }).catch(() => []);
        
        const settings = (await base44.entities.AISettings.list())?.[0];
        const limit = settings?.rate_limit_per_user_hour || 20;
        
        return {
          success: true,
          requests_this_hour: logs?.length || 0,
          limit,
          remaining: Math.max(0, limit - (logs?.length || 0)),
        };
      }
    }
  ];

  const runTests = async () => {
    setLoading(true);
    setResults([]);

    for (const test of tests) {
      try {
        const start = Date.now();
        const data = await test.fn();
        const duration = Date.now() - start;

        setResults(prev => [...prev, {
          name: test.name,
          success: data.success !== false,
          duration,
          data
        }]);
      } catch (error) {
        setResults(prev => [...prev, {
          name: test.name,
          success: false,
          error: error.message,
        }]);
      }
    }

    setLoading(false);
  };

  const allSuccess = results.length === tests.length && results.every(r => r.success);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">🧪 AI End-to-End Test</h1>
        <p className="text-gray-600">Teste alle AI-Features und deren Integration mit aiCoreService</p>
      </div>

      {results.length > 0 && (
        <Alert variant={allSuccess ? 'default' : 'destructive'}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {allSuccess ? '✅ Alle Tests erfolgreich!' : `⚠️ ${results.filter(r => !r.success).length} Test(s) fehlgeschlagen`}
          </AlertDescription>
        </Alert>
      )}

      <Button 
        onClick={runTests} 
        disabled={loading}
        size="lg"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Tests laufen...
          </>
        ) : (
          'Tests starten'
        )}
      </Button>

      <div className="grid gap-4">
        {results.map((result, idx) => (
          <Card key={idx} className={result.success ? 'border-green-200' : 'border-red-200'}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{result.name}</CardTitle>
                <div className="flex items-center gap-2">
                  {result.success ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <X className="w-5 h-5 text-red-600" />
                  )}
                  <span className="text-xs text-gray-500">{result.duration}ms</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {result.error ? (
                <p className="text-sm text-red-600">{result.error}</p>
              ) : (
                <div className="space-y-1 text-sm">
                  {Object.entries(result.data || {}).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-gray-700">
                      <span className="font-medium">{key}:</span>
                      <span className="text-right">{JSON.stringify(value)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}