import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function TimeEntryEditDialog({ entry, onClose }) {
    const [startTime, setStartTime] = useState(entry.start_time?.substring(0, 16) || '');
    const [endTime, setEndTime] = useState(entry.end_time?.substring(0, 16) || '');
    const [description, setDescription] = useState(entry.description || '');
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: (data) => base44.entities.TimeEntry.update(entry.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['timeEntries']);
            toast.success('Zeiteintrag aktualisiert');
            onClose();
        },
        onError: () => {
            toast.error('Fehler beim Aktualisieren');
        }
    });

    const handleSave = () => {
        if (!startTime) {
            toast.error('Startzeit ist erforderlich');
            return;
        }

        let durationMinutes = entry.duration_minutes;
        
        if (endTime) {
            const start = new Date(startTime);
            const end = new Date(endTime);
            if (end <= start) {
                toast.error('Endzeit muss nach Startzeit liegen');
                return;
            }
            durationMinutes = Math.round((end - start) / 60000);
        }

        updateMutation.mutate({
            start_time: startTime,
            end_time: endTime || null,
            duration_minutes: durationMinutes,
            description
        });
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Zeiteintrag bearbeiten</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div>
                        <Label>Startzeit</Label>
                        <Input
                            type="datetime-local"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                        />
                    </div>

                    <div>
                        <Label>Endzeit (optional)</Label>
                        <Input
                            type="datetime-local"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                        />
                    </div>

                    <div>
                        <Label>Beschreibung</Label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Was wurde gemacht?"
                            rows={3}
                        />
                    </div>

                    {startTime && endTime && (
                        <div className="p-3 bg-blue-50 rounded-lg text-sm">
                            <p className="text-gray-600">
                                Dauer: {Math.round((new Date(endTime) - new Date(startTime)) / 60000 / 60 * 100) / 100} Stunden
                            </p>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Abbrechen
                    </Button>
                    <Button onClick={handleSave}>
                        Speichern
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}