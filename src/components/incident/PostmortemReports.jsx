import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText } from 'lucide-react';

export default function PostmortemReports() {
  const postmortems = [
    { date: '2024-01-25', title: 'Payment Gateway Outage', duration: '45 min', affected: 1200 },
    { date: '2024-01-20', title: 'Storage System Failure', duration: '2 hours', affected: 3500 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Postmortem Reports
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {postmortems.map((p, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">{p.title}</span>
              <Badge className="bg-blue-100">{p.date}</Badge>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Duration: {p.duration}</span>
              <span>{p.affected} users affected</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}