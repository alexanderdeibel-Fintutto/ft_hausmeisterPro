import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users } from 'lucide-react';

/**
 * Legacy Component - zeigt jetzt Seat-Info statt Subscription
 */
export default function CurrentSubscription() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <CardTitle>Seat-basiertes Modell</CardTitle>
            <CardDescription>Bezahle nur für aktive Nutzer</CardDescription>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}