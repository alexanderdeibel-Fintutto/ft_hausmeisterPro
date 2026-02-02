import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Trash2, Plus, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function ScheduledReportsManager({ orgId }) {
  const [scheduledReports, setScheduledReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    report_type: 'task_summary',
    frequency: 'weekly',
    recipient_emails: ''
  });

  useEffect(() => {
    loadScheduledReports();
  }, []);

  async function loadScheduledReports() {
    setLoading(true);
    try {
      const reports = await base44.entities.Report.filter({
        org_id: orgId,
        is_scheduled: true
      });
      setScheduledReports(reports);
    } catch (error) {
      console.error('Error loading scheduled reports:', error);
      toast.error('Fehler beim Laden der geplanten Berichte');
    } finally {
      setLoading(false);
    }
  }

  async function handleScheduleReport(e) {
    e.preventDefault();
    
    const emails = formData.recipient_emails
      .split(',')
      .map(e => e.trim())
      .filter(e => e);

    if (emails.length === 0) {
      toast.error('Bitte geben Sie mindestens eine E-Mail-Adresse ein');
      return;
    }

    try {
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);

      await base44.entities.Report.create({
        org_id: orgId,
        report_type: formData.report_type,
        period: 'weekly',
        period_start: today.toISOString().split('T')[0],
        period_end: nextWeek.toISOString().split('T')[0],
        title: `Geplanter ${formData.report_type === 'task_summary' ? 'Task' : 'Auslastungs'}-Bericht`,
        is_scheduled: true,
        scheduled_frequency: formData.frequency,
        recipient_emails: emails,
        data: {},
        summary: {}
      });

      toast.success('Geplanter Bericht erstellt');
      setShowForm(false);
      setFormData({
        report_type: 'task_summary',
        frequency: 'weekly',
        recipient_emails: ''
      });
      await loadScheduledReports();
    } catch (error) {
      console.error('Error scheduling report:', error);
      toast.error('Fehler beim Erstellen des geplanten Berichts');
    }
  }

  async function deleteScheduledReport(reportId) {
    if (!window.confirm('Diesen geplanten Bericht löschen?')) return;

    try {
      await base44.entities.Report.delete(reportId);
      toast.success('Geplanter Bericht gelöscht');
      await loadScheduledReports();
    } catch (error) {
      console.error('Error deleting report:', error);
      toast.error('Fehler beim Löschen des Berichts');
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Geplante Berichte
        </CardTitle>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neuer geplanter Bericht
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleScheduleReport} className="p-4 bg-gray-50 rounded-lg space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Berichttyp</label>
              <select
                value={formData.report_type}
                onChange={(e) => setFormData({...formData, report_type: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="task_summary">Task-Bericht</option>
                <option value="user_capacity">Auslastungsbericht</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Häufigkeit</label>
              <select
                value={formData.frequency}
                onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="weekly">Wöchentlich (Montag)</option>
                <option value="monthly">Monatlich (1. des Monats)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Empfänger-E-Mails</label>
              <input
                type="text"
                placeholder="email1@example.com, email2@example.com"
                value={formData.recipient_emails}
                onChange={(e) => setFormData({...formData, recipient_emails: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <p className="text-xs text-gray-500 mt-1">Durch Kommas getrennt</p>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                Speichern
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Abbrechen
              </Button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-center py-8 text-gray-500">Laden...</div>
        ) : scheduledReports.length === 0 ? (
          <div className="text-center py-8 text-gray-500">Keine geplanten Berichte</div>
        ) : (
          <div className="space-y-3">
            {scheduledReports.map(report => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
              >
                <div>
                  <h4 className="font-medium">{report.title}</h4>
                  <p className="text-sm text-gray-600">
                    {report.scheduled_frequency === 'weekly' ? '📅 Wöchentlich' : '📅 Monatlich'}
                    {' • '}
                    {report.recipient_emails?.join(', ') || 'Keine Empfänger'}
                  </p>
                </div>
                <Button
                  onClick={() => deleteScheduledReport(report.id)}
                  variant="destructive"
                  size="sm"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}