import React, { useState, useEffect } from 'react';
import { X, Loader2, Calendar, AlertCircle } from 'lucide-react';
import { createTask } from '../components/services/hausmeister';
import { getOrgBuildings, getBuildingUnits } from '../components/services/hausmeister';
import { NotificationManager } from './NotificationSystem';

export default function TaskForm({ orgId, userId, onSuccess, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    building_id: '',
    unit_id: '',
    due_date: '',
    tenant_id: ''
  });

  const [buildings, setBuildings] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBuildings, setLoadingBuildings] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadBuildings = async () => {
      try {
        const data = await getOrgBuildings(orgId);
        setBuildings(data);
      } catch (err) {
        setError('Fehler beim Laden der Gebäude');
      } finally {
        setLoadingBuildings(false);
      }
    };
    loadBuildings();
  }, [orgId]);

  useEffect(() => {
    if (!formData.building_id) {
      setUnits([]);
      setFormData(prev => ({ ...prev, unit_id: '' }));
      return;
    }

    const loadUnits = async () => {
      try {
        const data = await getBuildingUnits(formData.building_id);
        setUnits(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadUnits();
  }, [formData.building_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Titel ist erforderlich');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const taskData = {
        ...formData,
        org_id: orgId,
        assigned_to: userId,
        status: 'offen',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const result = await createTask(taskData);
      if (result) {
        NotificationManager.success('Aufgabe erstellt', formData.title);
        onSuccess?.(result);
        onClose?.();
      } else {
        setError('Fehler beim Erstellen der Aufgabe');
        NotificationManager.error('Fehler', 'Aufgabe konnte nicht erstellt werden');
      }
    } catch (err) {
      setError(err.message || 'Fehler beim Erstellen der Aufgabe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center">
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-lg shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="font-bold text-lg">Neue Aufgabe</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Titel *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="z.B. Wasserhahn reparieren"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Beschreibung
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Weitere Details..."
              rows="3"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              disabled={loading}
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priorität
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              disabled={loading}
            >
              <option value="low">🔵 Niedrig</option>
              <option value="medium">🟡 Mittel</option>
              <option value="high">🔴 Dringend</option>
            </select>
          </div>

          {/* Building */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gebäude
            </label>
            {loadingBuildings ? (
              <div className="p-2 text-gray-500 text-sm">Lädt...</div>
            ) : (
              <select
                value={formData.building_id}
                onChange={(e) => setFormData({ ...formData, building_id: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                disabled={loading}
              >
                <option value="">Gebäude wählen</option>
                {buildings.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Unit */}
          {formData.building_id && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Einheit
              </label>
              <select
                value={formData.unit_id}
                onChange={(e) => setFormData({ ...formData, unit_id: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                disabled={loading}
              >
                <option value="">Einheit wählen (optional)</option>
                {units.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} {u.floor !== null ? `(${u.floor === 0 ? 'EG' : u.floor + '. OG'})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fällig am
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              disabled={loading}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium disabled:opacity-50"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Erstellen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}