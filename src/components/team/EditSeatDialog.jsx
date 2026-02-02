/**
 * Dialog zum Bearbeiten eines Seats
 * Status, Ressourcen-Zugriff, etc.
 */

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';

export default function EditSeatDialog({
  open,
  onOpenChange,
  seat,
  buildings = [],
  onSave
}) {
  const [formData, setFormData] = useState({
    status: 'active',
    selectedBuildings: []
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (seat) {
      setFormData({
        status: seat.status,
        selectedBuildings: seat.resource_access?.buildings || []
      });
    }
  }, [seat, open]);

  const handleBuildingToggle = (buildingId) => {
    setFormData(prev => ({
      ...prev,
      selectedBuildings: prev.selectedBuildings.includes(buildingId)
        ? prev.selectedBuildings.filter(id => id !== buildingId)
        : [...prev.selectedBuildings, buildingId]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        ...seat,
        status: formData.status,
        resource_access: {
          ...(seat?.resource_access || {}),
          buildings: formData.selectedBuildings.length > 0 
            ? formData.selectedBuildings 
            : undefined
        }
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Seat bearbeiten</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status */}
          <div className="space-y-2">
            <Label>Status</Label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="active">Aktiv</option>
              <option value="suspended">Suspendiert</option>
            </select>
          </div>

          {/* Objekt-Zugriff */}
          {buildings.length > 0 && (
            <div className="space-y-3">
              <Label>Objekt-Zugriff</Label>
              <div className="border rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto">
                {buildings.map((building) => (
                  <label
                    key={building.id}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={formData.selectedBuildings.includes(building.id)}
                      onCheckedChange={() => handleBuildingToggle(building.id)}
                    />
                    <span className="text-sm">
                      {building.name || building.street}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                {formData.selectedBuildings.length === 0
                  ? 'Alle Objekte zugänglich'
                  : `${formData.selectedBuildings.length} Objekt(e) ausgewählt`}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Abbrechen
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Wird gespeichert...
              </>
            ) : (
              'Speichern'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}