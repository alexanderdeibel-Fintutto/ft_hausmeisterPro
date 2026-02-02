import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Clock, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function MobileHome() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    activeCases: 0,
    upcomingReminders: 0,
    overdueTasks: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);

      const cases = await base44.entities.CaseStatus.filter({ user_id: u.id });
      const reminders = await base44.entities.Reminder.filter({
        user_id: u.id,
        is_completed: false
      });

      const active = cases.filter(c => c.status !== 'closed').length;
      const upcoming = reminders.filter(r => new Date(r.due_date) > new Date()).length;
      const overdue = reminders.filter(r => new Date(r.due_date) < new Date()).length;

      setStats({
        activeCases: active,
        upcomingReminders: upcoming,
        overdueTasks: overdue
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-600 to-indigo-800 pb-20">
      {/* Header */}
      <div className="bg-indigo-700 text-white p-4 pt-6">
        <h1 className="text-2xl font-bold">Mietrecht AI</h1>
        <p className="text-indigo-100 text-sm">Guten Tag, {user?.full_name?.split(' ')[0]}! 👋</p>
      </div>

      {/* Quick Stats */}
      <div className="px-4 py-4 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <Card className="bg-white/95">
            <CardContent className="pt-3 text-center">
              <p className="text-2xl font-bold text-indigo-600">{stats.activeCases}</p>
              <p className="text-xs text-gray-600">Aktive Fälle</p>
            </CardContent>
          </Card>
          <Card className="bg-white/95">
            <CardContent className="pt-3 text-center">
              <p className="text-2xl font-bold text-green-600">{stats.upcomingReminders}</p>
              <p className="text-xs text-gray-600">Anstehend</p>
            </CardContent>
          </Card>
          <Card className="bg-white/95">
            <CardContent className="pt-3 text-center">
              <p className="text-2xl font-bold text-red-600">{stats.overdueTasks}</p>
              <p className="text-xs text-gray-600">Überfällig</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2 pt-2">
          <Link to={createPageUrl('CaseTracker')}>
            <Button className="w-full bg-white text-indigo-600 font-semibold">
              <Plus className="w-4 h-4 mr-2" />
              Neuer Fall
            </Button>
          </Link>
          <Link to={createPageUrl('MietrechtAssistent')}>
            <Button variant="outline" className="w-full border-white text-white hover:bg-white/10">
              💬 Mit KI chatten
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Links */}
      <div className="px-4 py-4">
        <h2 className="text-white font-semibold text-sm mb-3">Schnellzugriff</h2>
        <div className="space-y-2">
          <Link to={createPageUrl('Reminders')}>
            <div className="bg-white/10 backdrop-blur rounded-lg p-3 flex items-center justify-between text-white hover:bg-white/20 transition">
              <span className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Erinnerungen
              </span>
              <span className="text-xs bg-white/20 px-2 py-1 rounded">{stats.upcomingReminders}</span>
            </div>
          </Link>
          <Link to={createPageUrl('MietrechtConversations')}>
            <div className="bg-white/10 backdrop-blur rounded-lg p-3 flex items-center justify-between text-white hover:bg-white/20 transition">
              <span className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Fälle & Chats
              </span>
            </div>
          </Link>
          <Link to={createPageUrl('Documents')}>
            <div className="bg-white/10 backdrop-blur rounded-lg p-3 flex items-center justify-between text-white hover:bg-white/20 transition">
              <span className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Dokumente
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}