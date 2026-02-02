import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import EnhancedPhotoUpload from './EnhancedPhotoUpload';

const ISSUE_CATEGORIES = [
  { value: 'heating', label: '🔥 Heizung' },
  { value: 'water', label: '💧 Wasser/Abwasser' },
  { value: 'electrical', label: '⚡ Elektrik' },
  { value: 'plumbing', label: '🚰 Klempnerei' },
  { value: 'door', label: '🚪 Türen/Fenster' },
  { value: 'paint', label: '🎨 Anstrich/Wände' },
  { value: 'pest', label: '🦠 Schädlinge' },
  { value: 'other', label: '📋 Sonstiges' }
];

const URGENCY_LEVELS = [
  { value: 'low', label: 'Niedrig', color: 'bg-blue-100 text-blue-800' },
  { value: 'normal', label: 'Normal', color: 'bg-gray-100 text-gray-800' },
  { value: 'high', label: 'Hoch', color: 'bg-orange-100 text-orange-800' },
  { value: 'emergency', label: 'Notfall', color: 'bg-red-100 text-red-800' }
];

export default function MaintenanceRequestForm({ unitId, onSuccess }) {
  const [formData, setFormData] = useState({
    category: 'other',
    description: '',
    urgency: 'normal',
    photos: []
  });
  const [submitting, setSubmitting] = useState(false);

  const handlePhotosChange = async (newPhotos) => {
    const uploadedPhotos = [];

    for (const photo of newPhotos) {
      if (!photo.path) {
        // Local photo - upload to Supabase
        try {
          const blob = await fetch(photo.data).then(r => r.blob());
          const fileName = `${Date.now()}-${photo.name}`;
          const { error: uploadError, data } = await supabase.storage
            .from('tenant-requests')
            .upload(`${unitId}/${fileName}`, blob);

          if (uploadError) throw uploadError;
          uploadedPhotos.push(data.path);
        } catch (error) {
          console.error('Error uploading photo:', error);
          toast.error('Fehler beim Hochladen eines Fotos');
        }
      } else {
        uploadedPhotos.push(photo.path);
      }
    }

    setFormData(prev => ({
      ...prev,
      photos: newPhotos.map((p, idx) => ({ ...p, path: uploadedPhotos[idx] || p.path }))
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.description.trim()) {
      toast.error('Bitte beschreiben Sie das Problem');
      return;
    }

    try {
      setSubmitting(true);

      const { data: user } = await supabase.auth.getUser();

      const { error } = await supabase
        .from('tasks')
        .insert({
          unit_id: unitId,
          title: ISSUE_CATEGORIES.find(c => c.value === formData.category)?.label || 'Wartungsanfrage',
          description: formData.description,
          category: formData.category,
          priority: formData.urgency === 'emergency' ? 'urgent' : formData.urgency === 'high' ? 'high' : 'normal',
          task_type: 'maintenance',
          status: 'open',
          source_app: 'hausmeisterpro',
          created_by: user.user.email,
          photo_urls: formData.photos.length > 0 ? formData.photos : null,
          reminder_enabled: true
        });

      if (error) throw error;

      toast.success('Anfrage eingereicht! Der Hausmeister wird sie bald bearbeiten.');
      setFormData({
        category: 'other',
        description: '',
        urgency: 'normal',
        photos: []
      });

      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error submitting request:', error);
      toast.error('Fehler beim Senden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-6 bg-white border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Art des Problems
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ISSUE_CATEGORIES.map(cat => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setFormData({ ...formData, category: cat.value })}
                className={`p-2 rounded-lg text-sm font-medium transition-all ${
                  formData.category === cat.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Beschreibung des Problems
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Bitte beschreiben Sie das Problem im Detail..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="4"
          />
        </div>

        {/* Urgency */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Dringlichkeit
          </label>
          <div className="flex gap-2 flex-wrap">
            {URGENCY_LEVELS.map(level => (
              <button
                key={level.value}
                type="button"
                onClick={() => setFormData({ ...formData, urgency: level.value })}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  formData.urgency === level.value
                    ? `${level.color} ring-2 ring-offset-2`
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Upload */}
        <EnhancedPhotoUpload
          photos={formData.photos}
          onPhotosChange={handlePhotosChange}
          disabled={submitting}
        />

        {/* Info */}
        <div className="flex gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900">
            Der Hausmeister wird deine Anfrage erhalten und sich so schnell wie möglich darum kümmern.
          </p>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={submitting || uploading}
          className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base font-medium"
        >
          <Send className="w-4 h-4 mr-2" />
          {submitting ? 'Wird gesendet...' : 'Anfrage senden'}
        </Button>
      </form>
    </Card>
  );
}