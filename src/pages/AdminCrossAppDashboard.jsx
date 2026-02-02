import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Settings, BarChart3, Users, FileText } from 'lucide-react';
import { toast } from 'sonner';
import BulkImportManager from '../components/admin/BulkImportManager';
import ShareManagementPanel from '../components/admin/ShareManagementPanel';
import ShareAnalyticsDashboard from '../components/admin/ShareAnalyticsDashboard';

export default function AdminCrossAppDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    initializeAdmin();
  }, []);

  const initializeAdmin = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setUserRole(currentUser?.role);

      if (currentUser?.role !== 'admin') {
        toast.error('Admin-Zugriff erforderlich');
        return;
      }

      setLoading(false);
    } catch (error) {
      console.error('Init error:', error);
      toast.error('Fehler beim Laden');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  if (userRole !== 'admin') {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-semibold">Admin-Zugriff erforderlich</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cross-App Admin Dashboard</h1>
          <p className="text-gray-600 text-sm mt-1">Bulk-Import, Share-Management & Analytics</p>
        </div>
        <Badge variant="outline" className="text-lg px-3 py-1">Admin</Badge>
      </div>

      <Tabs defaultValue="bulk-import" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-2xl">
          <TabsTrigger value="bulk-import" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Bulk-Import</span>
          </TabsTrigger>
          <TabsTrigger value="share-management" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Management</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bulk-import" className="space-y-4">
          <BulkImportManager onImportSuccess={() => initializeAdmin()} />
        </TabsContent>

        <TabsContent value="share-management" className="space-y-4">
          <ShareManagementPanel />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <ShareAnalyticsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}