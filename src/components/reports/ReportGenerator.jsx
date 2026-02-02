import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { FileText, Download, Calendar, Users, FileJson, Table2 } from 'lucide-react';
import { toast } from 'sonner';
import ScheduledReportsManager from './ScheduledReportsManager';
import ReportFilters from './ReportFilters';

export default function ReportGenerator({ orgId }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('weekly');
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({ reportType: null, dateRange: null });

  useEffect(() => {
    loadUser();
    loadReports();
  }, []);

  async function loadUser() {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  }

  async function loadReports() {
    setLoading(true);
    try {
      const reportList = await base44.entities.Report.filter({
        org_id: orgId
      });
      setReports(reportList.sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      ));
    } catch (error) {
      console.error('Error loading reports:', error);
      toast.error('Fehler beim Laden der Berichte');
    } finally {
      setLoading(false);
    }
  }

  async function generateTaskReport() {
    setGenerating(true);
    try {
      const today = new Date();
      const periodStart = getPeriodStart(today, selectedPeriod);
      const periodEnd = today.toISOString().split('T')[0];

      const response = await base44.functions.invoke('generateTaskReport', {
        orgId,
        periodStart,
        periodEnd,
        period: selectedPeriod
      });

      if (response.data.success) {
        toast.success('Task-Bericht erfolgreich erstellt');
        await loadReports();
      }
    } catch (error) {
      console.error('Error generating task report:', error);
      toast.error('Fehler beim Erstellen des Berichts');
    } finally {
      setGenerating(false);
    }
  }

  async function generateCapacityReport() {
    setGenerating(true);
    try {
      const today = new Date();
      const periodStart = getPeriodStart(today, selectedPeriod);
      const periodEnd = today.toISOString().split('T')[0];

      const response = await base44.functions.invoke('generateUserCapacityReport', {
        orgId,
        periodStart,
        periodEnd,
        period: selectedPeriod
      });

      if (response.data.success) {
        toast.success('Auslastungsbericht erfolgreich erstellt');
        await loadReports();
      }
    } catch (error) {
      console.error('Error generating capacity report:', error);
      toast.error('Fehler beim Erstellen des Berichts');
    } finally {
      setGenerating(false);
    }
  }

  async function exportReportPDF(reportId) {
    try {
      const response = await base44.functions.invoke('exportReportPDF', {
        reportId
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success('PDF erfolgreich heruntergeladen');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Fehler beim Exportieren');
    }
  }

  async function exportReportCSV(reportId) {
    try {
      const response = await base44.functions.invoke('exportReportCSV', {
        reportId
      });

      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${reportId}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success('CSV erfolgreich heruntergeladen');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Fehler beim Exportieren');
    }
  }

  async function exportReportExcel(reportId) {
    try {
      const response = await base44.functions.invoke('exportReportExcel', {
        reportId
      });

      const blob = new Blob([response.data], { type: 'application/vnd.ms-excel' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${reportId}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success('Excel erfolgreich heruntergeladen');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast.error('Fehler beim Exportieren');
    }
  }

  const filteredReports = reports.filter(report => {
    if (filters.reportType && report.report_type !== filters.reportType) return false;
    
    if (filters.dateRange) {
      const reportDate = new Date(report.created_date);
      const today = new Date();
      const dayOfWeek = today.getDay();
      const dayOfMonth = today.getDate();
      
      switch (filters.dateRange) {
        case 'week':
          const weekStart = new Date(today);
          weekStart.setDate(today.getDate() - dayOfWeek);
          return reportDate >= weekStart;
        case 'month':
          const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
          return reportDate >= monthStart;
        case 'quarter':
          const quarterStart = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1);
          return reportDate >= quarterStart;
        case 'year':
          const yearStart = new Date(today.getFullYear(), 0, 1);
          return reportDate >= yearStart;
        default:
          return true;
      }
    }
    
    return true;
  });

  function getPeriodStart(endDate, period) {
    const start = new Date(endDate);
    if (period === 'weekly') {
      start.setDate(start.getDate() - 7);
    } else if (period === 'monthly') {
      start.setMonth(start.getMonth() - 1);
    }
    return start.toISOString().split('T')[0];
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <FileText className="w-8 h-8" />
        Berichte
      </h1>

      {/* Report Generation */}
      <Card>
        <CardHeader>
          <CardTitle>Neuen Bericht erstellen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 flex-wrap">
            <div>
              <label className="block text-sm font-medium mb-2">Zeitraum</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border rounded-lg"
              >
                <option value="weekly">Wöchentlich</option>
                <option value="monthly">Monatlich</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <Button
                onClick={generateTaskReport}
                disabled={generating}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Task-Bericht
              </Button>

              <Button
                onClick={generateCapacityReport}
                disabled={generating}
                className="bg-green-600 hover:bg-green-700"
              >
                <Users className="w-4 h-4 mr-2" />
                Auslastungsbericht
              </Button>
            </div>
          </div>

          {generating && (
            <div className="p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
              Bericht wird generiert...
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scheduled Reports */}
      <ScheduledReportsManager orgId={orgId} />

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Generierte Berichte</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ReportFilters filters={filters} onFilterChange={setFilters} />
          {loading ? (
            <div className="text-center py-8 text-gray-500">Laden...</div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Keine Berichte verfügbar</div>
          ) : filteredReports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Keine Berichte mit den gewählten Filtern gefunden</div>
          ) : (
            <div className="space-y-3">
              {filteredReports.map(report => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <h3 className="font-medium">{report.title}</h3>
                    <p className="text-sm text-gray-600">
                      {report.report_type === 'task_summary' ? '📋 Task-Bericht' : '👥 Auslastungsbericht'}
                      {' • '}
                      {report.period_start} bis {report.period_end}
                      {' • '}
                      Erstellt: {new Date(report.created_date).toLocaleDateString('de-DE')}
                    </p>
                    {report.summary && (
                      <div className="mt-2 text-sm text-gray-700">
                        {report.report_type === 'task_summary' ? (
                          <p>✓ {report.summary.total_completed} Aufgaben abgeschlossen</p>
                        ) : (
                          <p>Ø {report.summary.average_completion_rate}% Abschlussquote</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => exportReportPDF(report.id)}
                      size="sm"
                      variant="outline"
                      title="Als PDF exportieren"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => exportReportCSV(report.id)}
                      size="sm"
                      variant="outline"
                      title="Als CSV exportieren"
                    >
                      <Table2 className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => exportReportExcel(report.id)}
                      size="sm"
                      variant="outline"
                      title="Als Excel exportieren"
                    >
                      <FileJson className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}