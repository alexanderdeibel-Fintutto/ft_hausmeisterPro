import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Download, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import DocumentUsageAnalytics from '../components/analytics/DocumentUsageAnalytics';
import DocumentPerformanceAnalytics from '../components/analytics/DocumentPerformanceAnalytics';
import CustomAnalyticsBuilder from '../components/analytics/CustomAnalyticsBuilder';
import PredictiveAnalytics from '../components/analytics/PredictiveAnalytics';
import BIIntegration from '../components/analytics/BIIntegration';

export default function DocumentAnalyticsDashboard() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const docs = await base44.entities.Document.filter(
        { created_by: user.email },
        '-created_date',
        50
      );
      setDocuments(docs || []);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      await loadData();
      toast.success('Daten aktualisiert');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportReport = async () => {
    toast.success('Report wird generiert...');
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Usage, Performance & Business Intelligence</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            variant="outline"
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Aktualisieren
          </Button>
          <Button onClick={handleExportReport} className="gap-2">
            <Download className="w-4 h-4" />
            Exportieren
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="usage" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="usage" className="text-xs">Nutzung</TabsTrigger>
          <TabsTrigger value="performance" className="text-xs">Performance</TabsTrigger>
          <TabsTrigger value="custom" className="text-xs">Benutzerdefiniert</TabsTrigger>
          <TabsTrigger value="predictive" className="text-xs">Vorhersage</TabsTrigger>
          <TabsTrigger value="bi" className="text-xs">BI Integration</TabsTrigger>
        </TabsList>

        <TabsContent value="usage">
          <DocumentUsageAnalytics documents={documents} />
        </TabsContent>

        <TabsContent value="performance">
          <DocumentPerformanceAnalytics />
        </TabsContent>

        <TabsContent value="custom">
          <CustomAnalyticsBuilder />
        </TabsContent>

        <TabsContent value="predictive">
          <PredictiveAnalytics />
        </TabsContent>

        <TabsContent value="bi">
          <BIIntegration />
        </TabsContent>
      </Tabs>
    </div>
  );
}