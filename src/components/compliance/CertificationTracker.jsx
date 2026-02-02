import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, Calendar } from 'lucide-react';

export default function CertificationTracker() {
  const certifications = [
    { name: 'HIPAA', status: 'certified', expires: '2026-12-31', score: 95 },
    { name: 'ISO 27001', status: 'in_progress', expires: '2026-06-30', score: 87 },
    { name: 'SOC 2 Type II', status: 'certified', expires: '2027-03-15', score: 92 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Award className="w-4 h-4" />
          Certifications
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {certifications.map(c => (
          <div key={c.name} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">{c.name}</span>
              <Badge className={c.status === 'certified' ? 'bg-green-100' : 'bg-yellow-100'}>
                {c.status === 'certified' ? 'Certified' : 'In Progress'}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {c.expires}
              </span>
              <span className="font-medium text-blue-600">{c.score}%</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}