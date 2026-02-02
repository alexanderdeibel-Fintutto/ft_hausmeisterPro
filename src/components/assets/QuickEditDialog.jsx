import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, X } from 'lucide-react';

export default function QuickEditDialog({ asset, open, onClose, onSave }) {
    const [formData, setFormData] = useState({
        current_location: asset?.current_location || '',
        condition: asset?.condition || 'good',
        status: asset?.status || 'available'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(asset.id, formData);
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Schnellbearbeitung: {asset?.name}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="location">Standort</Label>
                        <Input
                            id="location"
                            value={formData.current_location}
                            onChange={(e) => setFormData({ ...formData, current_location: e.target.value })}
                            placeholder="z.B. Lager A, Raum 203"
                        />
                    </div>

                    <div>
                        <Label htmlFor="condition">Zustand</Label>
                        <Select 
                            value={formData.condition} 
                            onValueChange={(value) => setFormData({ ...formData, condition: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="excellent">Ausgezeichnet</SelectItem>
                                <SelectItem value="good">Gut</SelectItem>
                                <SelectItem value="fair">Befriedigend</SelectItem>
                                <SelectItem value="poor">Schlecht</SelectItem>
                                <SelectItem value="defective">Defekt</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="status">Status</Label>
                        <Select 
                            value={formData.status} 
                            onValueChange={(value) => setFormData({ ...formData, status: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="available">Verfügbar</SelectItem>
                                <SelectItem value="in_use">In Nutzung</SelectItem>
                                <SelectItem value="maintenance">Wartung</SelectItem>
                                <SelectItem value="broken">Defekt</SelectItem>
                                <SelectItem value="retired">Außer Betrieb</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>
                            <X className="w-4 h-4 mr-2" />
                            Abbrechen
                        </Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                            <Save className="w-4 h-4 mr-2" />
                            Speichern
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}