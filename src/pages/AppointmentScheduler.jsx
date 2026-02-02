import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Plus, Trash2, Check, MapPin, Clock } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function AppointmentScheduler() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date_time: '',
    location: '',
    appointment_type: 'court_hearing'
  });

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const user = await base44.auth.me();
      const appts = await base44.entities.Appointment.filter(
        { user_id: user.id },
        'date_time',
        50
      );
      setAppointments(appts || []);
    } catch (err) {
      toast.error('Fehler beim Laden der Termine');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await base44.auth.me();
      
      await base44.entities.Appointment.create({
        user_id: user.id,
        ...formData
      });

      setFormData({
        title: '',
        date_time: '',
        location: '',
        appointment_type: 'court_hearing'
      });
      setShowForm(false);
      loadAppointments();
      toast.success('Termin erstellt');
    } catch (err) {
      toast.error('Fehler beim Erstellen');
    }
  };

  const deleteAppointment = async (id) => {
    if (confirm('Termin wirklich löschen?')) {
      try {
        await base44.entities.Appointment.delete(id);
        setAppointments(prev => prev.filter(a => a.id !== id));
        toast.success('Termin gelöscht');
      } catch (err) {
        toast.error('Fehler beim Löschen');
      }
    }
  };

  const completeAppointment = async (id) => {
    try {
      await base44.entities.Appointment.update(id, {
        status: 'completed'
      });
      loadAppointments();
      toast.success('Termin als erledigt markiert');
    } catch (err) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </AuthGuard>
    );
  }

  const upcomingAppointments = appointments.filter(a => a.status === 'scheduled');
  const completedAppointments = appointments.filter(a => a.status === 'completed');

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Termin-Planer</h1>
            <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
              <Plus className="w-4 h-4 mr-2" />
              Neuer Termin
            </Button>
          </div>

          {showForm && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    placeholder="Termin-Titel"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                  <Input
                    type="datetime-local"
                    value={formData.date_time}
                    onChange={(e) => setFormData({ ...formData, date_time: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Ort"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                  <select
                    value={formData.appointment_type}
                    onChange={(e) => setFormData({ ...formData, appointment_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="court_hearing">Gerichtsverhandlung</option>
                    <option value="lawyer_meeting">Anwalt-Termin</option>
                    <option value="mediation">Mediation</option>
                    <option value="document_submission">Dokumenteneinreichung</option>
                    <option value="other">Sonstiges</option>
                  </select>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1">Speichern</Button>
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                      Abbrechen
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Upcoming */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Anstehende Termine</h2>
            <div className="space-y-3">
              {upcomingAppointments.length === 0 ? (
                <Card className="p-6 text-center text-gray-500">Keine anstehenden Termine</Card>
              ) : (
                upcomingAppointments.map(appt => (
                  <Card key={appt.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{appt.title}</h3>
                          <div className="flex gap-4 mt-2 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {format(new Date(appt.date_time), 'PPp', { locale: de })}
                            </span>
                            {appt.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {appt.location}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => completeAppointment(appt.id)}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Erledigt
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteAppointment(appt.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Completed */}
          {completedAppointments.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Erledigte Termine</h2>
              <div className="space-y-3">
                {completedAppointments.map(appt => (
                  <Card key={appt.id} className="opacity-60">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{appt.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            ✓ {format(new Date(appt.date_time), 'PPp', { locale: de })}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteAppointment(appt.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}