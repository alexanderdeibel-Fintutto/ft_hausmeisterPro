import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Check, Trash2, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    due_date: '',
    priority: 'medium'
  });

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      const user = await base44.auth.me();
      const rems = await base44.entities.Reminder.filter(
        { user_id: user.id, is_completed: false },
        'due_date'
      );
      setReminders(rems || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.due_date) {
      toast.error('Titel und Datum erforderlich');
      return;
    }

    try {
      const user = await base44.auth.me();
      await base44.entities.Reminder.create({
        user_id: user.id,
        ...formData
      });

      setFormData({ title: '', due_date: '', priority: 'medium' });
      setShowForm(false);
      loadReminders();
      toast.success('Erinnerung erstellt');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  const completeReminder = async (id) => {
    try {
      await base44.entities.Reminder.update(id, {
        is_completed: true,
        completed_at: new Date().toISOString()
      });
      loadReminders();
      toast.success('Erledigt!');
    } catch (err) {
      toast.error('Fehler');
    }
  };

  const deleteReminder = async (id) => {
    if (confirm('Erinnerung wirklich löschen?')) {
      try {
        await base44.entities.Reminder.delete(id);
        loadReminders();
        toast.success('Gelöscht');
      } catch (err) {
        toast.error('Fehler');
      }
    }
  };

  if (loading) return <div>Lädt...</div>;

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800'
  };

  const overdue = reminders.filter(r => new Date(r.due_date) < new Date());
  const upcoming = reminders.filter(r => new Date(r.due_date) >= new Date());

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Erinnerungen">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Erinnerungen</h1>
            <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
              <Plus className="w-4 h-4 mr-2" />
              Neue Erinnerung
            </Button>
          </div>

          {showForm && (
            <Card className="mb-6">
              <CardContent className="pt-6 space-y-4">
                <Input
                  placeholder="Erinnerungs-Titel"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />

                <Input
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                />

                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="low">Niedrig</option>
                  <option value="medium">Mittel</option>
                  <option value="high">Hoch</option>
                  <option value="urgent">Dringend</option>
                </select>

                <div className="flex gap-2">
                  <Button onClick={handleCreate} className="flex-1">Erstellen</Button>
                  <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                    Abbrechen
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {overdue.length > 0 && (
            <>
              <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Überfällig ({overdue.length})
              </h2>
              <div className="space-y-3 mb-8">
                {overdue.map(reminder => (
                  <Card key={reminder.id} className="border-red-200 bg-red-50">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{reminder.title}</p>
                          <p className="text-sm text-red-600 mt-1">
                            Fällig: {new Date(reminder.due_date).toLocaleString('de-DE')}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[reminder.priority]}`}>
                          {reminder.priority.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button
                          size="sm"
                          onClick={() => completeReminder(reminder.id)}
                          className="flex-1 bg-green-600"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Erledigt
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteReminder(reminder.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            Anstehend ({upcoming.length})
          </h2>
          <div className="space-y-3">
            {upcoming.map(reminder => (
              <Card key={reminder.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{reminder.title}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(reminder.due_date).toLocaleString('de-DE')}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[reminder.priority]}`}>
                      {reminder.priority.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      onClick={() => completeReminder(reminder.id)}
                      className="flex-1 bg-green-600"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Erledigt
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteReminder(reminder.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {reminders.length === 0 && !showForm && (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Erinnerungen. Erstelle eine!</p>
            </Card>
          )}
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}