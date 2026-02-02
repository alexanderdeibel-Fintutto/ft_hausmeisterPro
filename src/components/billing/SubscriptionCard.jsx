import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';

/**
 * Legacy Component - Subscription-System entfernt
 */
export default function SubscriptionCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Seat-basiert
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">
          Bezahlung erfolgt jetzt pro aktivem Seat in deiner Organisation.
        </p>
      </CardContent>
    </Card>
  );
}