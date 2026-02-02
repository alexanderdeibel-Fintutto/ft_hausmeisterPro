import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Link as LinkIcon, Settings, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function PartnerIntegration() {
  const [partners] = useState([
    { id: 1, name: 'DocumentHub Pro', status: 'active', revenue: 4250, commission: 10, logo: '🏢' },
    { id: 2, name: 'Legal Services Ltd', status: 'active', revenue: 3100, commission: 15, logo: '⚖️' },
    { id: 3, name: 'Enterprise Solutions', status: 'pending', revenue: 0, commission: 12, logo: '🚀' },
    { id: 4, name: 'Tech Innovations', status: 'inactive', revenue: 1520, commission: 8, logo: '💡' }
  ]);

  const totalRevenue = partners.reduce((sum, p) => sum + p.revenue, 0);
  const activePartners = partners.filter(p => p.status === 'active').length;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-3">
            <p className="text-xs text-gray-600">Partner Umsatz</p>
            <p className="text-xl font-bold text-gray-900 mt-1">${totalRevenue.toFixed(0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3">
            <p className="text-xs text-gray-600">Aktive Partner</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{activePartners}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3">
            <p className="text-xs text-gray-600">Gesamt</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{partners.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Partners List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {partners.map(partner => (
          <Card key={partner.id}>
            <CardContent className="pt-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-2 flex-1">
                  <span className="text-2xl">{partner.logo}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">{partner.name}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                      <TrendingUp className="w-3 h-3" />
                      ${partner.revenue}
                      <span>•</span>
                      {partner.commission}% komm.
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={
                    partner.status === 'active' ? 'bg-green-100 text-green-800' :
                    partner.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }>
                    {partner.status}
                  </Badge>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                    <Settings className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Partner */}
      <Button className="w-full gap-2 text-xs">
        <Users className="w-3 h-3" />
        Partner hinzufügen
      </Button>
    </div>
  );
}