import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle } from 'lucide-react';

export default function BudgetAlerts() {
  const budgets = [
    { category: 'Compute', spent: 4500, budget: 5000, threshold: 90 },
    { category: 'Storage', spent: 2300, budget: 3000, threshold: 80 },
    { category: 'Network', spent: 1200, budget: 1500, threshold: 80 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Budget Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {budgets.map((b, idx) => {
          const percentage = (b.spent / b.budget) * 100;
          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{b.category}</span>
                <Badge className={percentage > b.threshold ? 'bg-yellow-100' : 'bg-green-100'}>
                  {percentage.toFixed(0)}%
                </Badge>
              </div>
              <Progress value={percentage} className="h-2" />
              <p className="text-xs text-gray-500">€{b.spent} / €{b.budget}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}