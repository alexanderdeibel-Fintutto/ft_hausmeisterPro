import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Camera, MapPin, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useOfflineSyncManager } from '../hooks/useOfflineSyncManager';
import { useLocationCapture } from '../hooks/useLocationCapture';

export default function CostCaptureForm({ taskId, buildingId, orgId, userId, onSuccess }) {
  const [formData, setFormData] = useState({
    cost_type: 'material',
    description: '',
    quantity: 1,
    unit: 'Stück',
    unit_price: 0,
    vendor: '',
    date_incurred: new Date().toISOString().split('T')[0]
  });
  const [photos, setPhotos] = useState([]);
  const [location, setLocation] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const { addToQueue, performFullSync } = useOfflineSyncManager();
  const { captureLocation, isCapturing: isCapturingLocation } = useLocationCapture();

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleCaptureLocation = async () => {
    try {
      const loc = await captureLocation();
      setLocation(loc);
      toast.success(`Position erfasst (Genauigkeit: ${loc.accuracy?.toFixed(0)}m)`);
    } catch (error) {
      console.error('Error capturing location:', error);
    }
  };

  const handlePhotoCapture = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotos([...photos, {
          file: file,
          preview: event.target.result,
          id: `${Date.now()}_${Math.random()}`
        }]);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error handling photo:', error);
      toast.error('Fehler beim Verarbeiten des Fotos');
    }
  };

  const removePhoto = (id) => {
    setPhotos(photos.filter(p => p.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.description || !formData.unit_price) {
      toast.error('Bitte erforderliche Felder ausfüllen');
      return;
    }

    try {
      setSaving(true);
      const totalCost = (formData.quantity || 0) * (formData.unit_price || 0);

      const costData = {
        org_id: orgId,
        task_id: taskId,
        building_id: buildingId,
        cost_type: formData.cost_type,
        description: formData.description,
        quantity: formData.quantity,
        unit: formData.unit,
        unit_price: formData.unit_price,
        total_cost: totalCost,
        vendor: formData.vendor,
        date_incurred: formData.date_incurred,
        status: 'pending'
      };

      let costEntryId;

      if (isOffline) {
        // Add to offline queue
        costEntryId = addToQueue({ type: 'cost', data: costData });
        toast.success('Kosten werden offline gespeichert. Wird synchronisiert, wenn Verbindung verfügbar ist.');
      } else {
        // Save directly to Supabase
        const { data: insertedData, error } = await supabase
          .from('cost_entries')
          .insert(costData)
          .select()
          .single();

        if (error) throw error;
        costEntryId = insertedData.id;
      }

      // Upload photos
      if (photos.length > 0) {
        for (const photo of photos) {
          try {
            if (photo.file) {
              // Upload to storage
              const fileExt = photo.file.name.split('.').pop();
              const fileName = `${costEntryId}_${Date.now()}.${fileExt}`;
              
              const { error: uploadError } = await supabase.storage
                .from('cost-photos')
                .upload(fileName, photo.file);

              if (uploadError && !isOffline) throw uploadError;

              let publicUrl = photo.preview; // Use preview if offline

              if (!isOffline) {
                const { data: { publicUrl: url } } = supabase.storage
                  .from('cost-photos')
                  .getPublicUrl(fileName);
                publicUrl = url;
              }

              const photoData = {
                org_id: orgId,
                cost_entry_id: costEntryId,
                photo_url: publicUrl,
                file_name: photo.file.name,
                description: formData.description
              };

              if (isOffline) {
                addToQueue({ type: 'photo', data: photoData });
              } else {
                await supabase
                  .from('cost_photos')
                  .insert(photoData);
              }
            }
          } catch (error) {
            console.error('Error uploading photo:', error);
          }
        }
      }

      // Save location if captured
      if (location) {
        const locationData = {
          org_id: orgId,
          task_id: taskId,
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          address: location.address,
          location_type: 'cost_entry',
          timestamp: location.timestamp
        };

        if (isOffline) {
          addToQueue({ type: 'location', data: locationData });
        } else {
          await supabase
            .from('task_locations')
            .insert(locationData);
        }
      }

      toast.success('Kosten erfasst!');
      
      if (isOffline) {
        performFullSync();
      }

      onSuccess?.();
      resetForm();
    } catch (error) {
      console.error('Error saving cost:', error);
      toast.error('Fehler beim Speichern der Kosten');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      cost_type: 'material',
      description: '',
      quantity: 1,
      unit: 'Stück',
      unit_price: 0,
      vendor: '',
      date_incurred: new Date().toISOString().split('T')[0]
    });
    setPhotos([]);
    setLocation(null);
  };

  const totalCost = (formData.quantity || 0) * (formData.unit_price || 0);

  return (
    <Card className="p-4 space-y-4">
      {isOffline && (
        <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
          📡 Offline-Modus: Änderungen werden lokal gespeichert und synchronisiert, wenn Verbindung verfügbar ist.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-sm font-medium">Art *</Label>
          <Select
            value={formData.cost_type}
            onValueChange={(value) => setFormData({...formData, cost_type: value})}
          >
            <SelectTrigger className="text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="material">Material</SelectItem>
              <SelectItem value="labor">Arbeitszeit</SelectItem>
              <SelectItem value="external_service">Externe Dienstleistung</SelectItem>
              <SelectItem value="equipment">Ausrüstung</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium">Beschreibung *</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            placeholder="z.B. Farbe Weiß 5L"
            rows={2}
            required
            className="text-base"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-sm font-medium">Menge</Label>
            <Input
              type="number"
              min="0.1"
              step="0.1"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: parseFloat(e.target.value) || 0})}
              className="text-base"
            />
          </div>
          <div>
            <Label className="text-sm font-medium">Einheit</Label>
            <Select
              value={formData.unit}
              onValueChange={(value) => setFormData({...formData, unit: value})}
            >
              <SelectTrigger className="text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Stück">Stück</SelectItem>
                <SelectItem value="Stunde">Stunde</SelectItem>
                <SelectItem value="Meter">Meter</SelectItem>
                <SelectItem value="Liter">Liter</SelectItem>
                <SelectItem value="kg">kg</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-sm font-medium">Preis pro Einheit (€) *</Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={formData.unit_price}
              onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value) || 0})}
              required
              className="text-base"
            />
          </div>
          <div>
            <Label className="text-sm font-medium">Gesamt (€)</Label>
            <Input
              disabled
              value={totalCost.toFixed(2)}
              className="text-base bg-gray-50"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium">Anbieter</Label>
          <Input
            value={formData.vendor}
            onChange={(e) => setFormData({...formData, vendor: e.target.value})}
            placeholder="z.B. Baumarkt"
            className="text-base"
          />
        </div>

        {/* Photos Section */}
        <div className="border-t pt-4">
          <Label className="text-sm font-medium block mb-3">Fotos</Label>
          <label className="flex items-center justify-center gap-2 px-4 py-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition active:scale-95">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoCapture}
              className="hidden"
            />
            <Camera className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Foto aufnehmen</span>
          </label>

          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {photos.map((photo) => (
                <div key={photo.id} className="relative aspect-square group">
                  <img
                    src={photo.preview}
                    alt="Cost photo"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition active:scale-90"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Location Section */}
        <div className="border-t pt-4">
          <Label className="text-sm font-medium block mb-3">Standort</Label>
          <Button
            type="button"
            onClick={handleCaptureLocation}
            disabled={isCapturingLocation}
            variant="outline"
            className="w-full"
          >
            <MapPin className="w-4 h-4 mr-2" />
            {isCapturingLocation ? 'Wird erfasst...' : 'Position erfassen'}
          </Button>
          
          {location && (
            <div className="mt-3 p-3 bg-green-50 rounded-lg text-sm">
              <p className="text-green-800 font-medium">✓ Position erfasst</p>
              <p className="text-green-700 text-xs mt-1">
                {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)} 
                {location.accuracy && ` (Genauigkeit: ${location.accuracy.toFixed(0)}m)`}
              </p>
              {location.address && (
                <p className="text-green-700 text-xs mt-1">{location.address}</p>
              )}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-base font-medium active:scale-95"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Wird gespeichert...' : 'Kosten speichern'}
        </Button>
      </form>
    </Card>
  );
}