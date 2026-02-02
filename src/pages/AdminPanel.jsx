import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Settings, AlertCircle, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';
import FeatureGate from '@/components/hausmeister/FeatureGate';

export default function AdminPanel() {
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);

      // Check if admin
      if (user.role !== 'admin') {
        toast.error('Nur Admins können auf diesen Bereich zugreifen');
        return;
      }

      const users = await base44.entities.User.list();
      setAllUsers(users || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteUser = async () => {
    if (!inviteEmail.trim()) {
      toast.error('Email erforderlich');
      return;
    }

    try {
      await base44.users.inviteUser(inviteEmail, 'user');
      setInviteEmail('');
      loadAdminData();
      toast.success('Einladung gesendet!');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  if (loading) return <div>Lädt...</div>;

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-900">Zugriff verweigert: Nur für Administratoren</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AuthGuard>
      <FeatureGate requiredTier="business" featureName="Admin-Panel">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
            <Settings className="w-8 h-8" />
            Admin Panel
          </h1>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Gesamt Nutzer</p>
                <p className="text-3xl font-bold text-indigo-600 mt-1">{allUsers.length}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Admins</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">
                  {allUsers.filter(u => u.role === 'admin').length}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <p className="text-gray-600 text-sm">Reguläre Nutzer</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {allUsers.filter(u => u.role === 'user').length}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Invite */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Neuen Nutzer einladen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Email Adresse"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Button onClick={handleInviteUser} className="bg-indigo-600">
                  Einladen
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Users List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Nutzer ({allUsers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {allUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{user.full_name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-xs font-medium ${
                      user.role === 'admin'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}