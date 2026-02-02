import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function MultiTenantManager() {
  const [tenants, setTenants] = useState([
    { id: 1, name: 'Acme Corp', plan: 'Enterprise', users: 245, status: 'active' },
    { id: 2, name: 'StartUp Inc', plan: 'Pro', users: 45, status: 'active' },
    { id: 3, name: 'Legacy Client', plan: 'Basic', users: 12, status: 'inactive' }
  ]);

  const handleAddTenant = () => {
    toast.info('Neuen Mieter erstellen');
  };

  const handleRemove = (id) => {
    setTenants(tenants.filter(t => t.id !== id));
    toast.success('Mieter entfernt');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Tenants ({tenants.length})
          </span>
          <Button onClick={handleAddTenant} size="sm" className="gap-1 text-xs">
            <Plus className="w-3 h-3" />
            Neu
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 max-h-48 overflow-y-auto">
        {tenants.map(tenant => (
          <div key={tenant.id} className="p-2 bg-gray-50 rounded border text-xs">
            <div className="flex items-center justify-between mb-1">
              <p className="font-medium text-gray-900">{tenant.name}</p>
              <Badge className={tenant.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                {tenant.status}
              </Badge>
            </div>
            <p className="text-gray-600">Plan: {tenant.plan} • Users: {tenant.users}</p>
            <Button onClick={() => handleRemove(tenant.id)} size="sm" variant="ghost" className="w-full h-6 text-xs mt-1">
              <Trash2 className="w-3 h-3 text-red-600" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}