import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Plus, Trash2, Edit2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

const statusColors = {
  initial: 'bg-gray-100 text-gray-800',
  preparing: 'bg-blue-100 text-blue-800',
  submitted: 'bg-indigo-100 text-indigo-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-200 text-gray-700'
};

const priorityColors = {
  low: 'text-gray-600',
  medium: 'text-blue-600',
  high: 'text-orange-600',
  urgent: 'text-red-600'
};

export default function CaseTracker() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      const user = await base44.auth.me();
      const casesList = await base44.entities.CaseStatus.filter(
        { user_id: user.id },
        '-created_date',
        50
      );
      setCases(casesList || []);
    } catch (err) {
      toast.error('Fehler beim Laden der Fälle');
    } finally {
      setLoading(false);
    }
  };

  const deleteCase = async (id) => {
    if (confirm('Fall wirklich löschen?')) {
      try {
        await base44.entities.CaseStatus.delete(id);
        setCases(prev => prev.filter(c => c.id !== id));
        toast.success('Fall gelöscht');
      } catch (err) {
        toast.error('Fehler beim Löschen');
      }
    }
  };

  const getCaseIcon = (status) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in_progress':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-blue-600" />;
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

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Fall-Tracker</h1>
            <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
              <Plus className="w-4 h-4 mr-2" />
              Neuer Fall
            </Button>
          </div>

          {cases.length === 0 ? (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Fälle vorhanden</p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {cases.map(caseItem => (
                <Card key={caseItem.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      {getCaseIcon(caseItem.status)}
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{caseItem.title}</h3>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[caseItem.status]}`}>
                            {caseItem.status}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 mb-3">{caseItem.description}</p>

                        <div className="mb-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-600">Fortschritt</span>
                            <span className="font-medium">{caseItem.progress_percentage}%</span>
                          </div>
                          <Progress value={caseItem.progress_percentage} />
                        </div>

                        {caseItem.next_action && (
                          <p className="text-sm text-gray-700 p-2 bg-blue-50 rounded mb-3">
                            <strong>Nächste Aktion:</strong> {caseItem.next_action}
                            {caseItem.next_action_date && (
                              <span className="ml-2 text-blue-600">
                                ({new Date(caseItem.next_action_date).toLocaleDateString('de-DE')})
                              </span>
                            )}
                          </p>
                        )}

                        <div className="flex gap-2 text-xs text-gray-500">
                          <span>📁 {caseItem.case_type}</span>
                          <span>⭐ {caseItem.priority}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => deleteCase(caseItem.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}