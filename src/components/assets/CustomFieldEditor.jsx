import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Plus, X } from 'lucide-react';

export default function CustomFieldEditor({ open, onClose, field, orgId }) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        field_name: '',
        display_name: '',
        field_type: 'text',
        options: [],
        required: false,
        searchable: true,
        show_in_list: false,
        is_active: true,
        order: 0
    });
    const [newOption, setNewOption] = useState('');

    useEffect(() => {
        if (field) {
            setFormData({
                field_name: field.field_name || '',
                display_name: field.display_name || '',
                field_type: field.field_type || 'text',
                options: field.options || [],
                required: field.required || false,
                searchable: field.searchable !== false,
                show_in_list: field.show_in_list || false,
                is_active: field.is_active !== false,
                order: field.order || 0
            });
        } else {
            setFormData({
                field_name: '',
                display_name: '',
                field_type: 'text',
                options: [],
                required: false,
                searchable: true,
                show_in_list: false,
                is_active: true,
                order: 0
            });
        }
    }, [field, open]);

    const saveMutation = useMutation({
        mutationFn: async (data) => {
            if (field) {
                return await base44.entities.AssetCustomField.update(field.id, data);
            } else {
                return await base44.entities.AssetCustomField.create({
                    ...data,
                    org_id: orgId
                });
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset-custom-fields'] });
            toast.success(field ? 'Feld aktualisiert' : 'Feld erstellt');
            onClose();
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!formData.field_name || !formData.display_name) {
            toast.error('Bitte alle Pflichtfelder ausfüllen');
            return;
        }

        // Sanitize field_name
        const sanitizedFieldName = formData.field_name
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, '_')
            .replace(/_+/g, '_');

        if (formData.field_type === 'select' && formData.options.length === 0) {
            toast.error('Bitte mindestens eine Option für Select-Feld hinzufügen');
            return;
        }

        saveMutation.mutate({
            ...formData,
            field_name: sanitizedFieldName
        });
    };

    const addOption = () => {
        if (newOption.trim()) {
            setFormData({
                ...formData,
                options: [...formData.options, newOption.trim()]
            });
            setNewOption('');
        }
    };

    const removeOption = (index) => {
        setFormData({
            ...formData,
            options: formData.options.filter((_, i) => i !== index)
        });
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {field ? 'Feld bearbeiten' : 'Neues Feld erstellen'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Anzeigename *</Label>
                            <Input
                                value={formData.display_name}
                                onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                                placeholder="z.B. Projektkennzeichen"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Feldname (technisch) *</Label>
                            <Input
                                value={formData.field_name}
                                onChange={(e) => setFormData({...formData, field_name: e.target.value})}
                                placeholder="z.B. project_code"
                                required
                            />
                            <p className="text-xs text-gray-500">
                                Nur Kleinbuchstaben, Zahlen und Unterstriche
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Feldtyp *</Label>
                        <Select 
                            value={formData.field_type} 
                            onValueChange={(value) => setFormData({...formData, field_type: value})}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="text">Text (einzeilig)</SelectItem>
                                <SelectItem value="textarea">Textfeld (mehrzeilig)</SelectItem>
                                <SelectItem value="number">Zahl</SelectItem>
                                <SelectItem value="date">Datum</SelectItem>
                                <SelectItem value="select">Auswahl (Select)</SelectItem>
                                <SelectItem value="checkbox">Checkbox (Ja/Nein)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {formData.field_type === 'select' && (
                        <div className="space-y-2">
                            <Label>Auswahloptionen</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={newOption}
                                    onChange={(e) => setNewOption(e.target.value)}
                                    placeholder="Option eingeben"
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addOption())}
                                />
                                <Button type="button" onClick={addOption}>
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.options.map((option, index) => (
                                    <Badge key={index} variant="secondary" className="gap-1">
                                        {option}
                                        <button
                                            type="button"
                                            onClick={() => removeOption(index)}
                                            className="ml-1 hover:bg-red-100 rounded-full p-0.5"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-3 border-t pt-4">
                        <div className="flex items-center justify-between">
                            <Label>Pflichtfeld</Label>
                            <Switch
                                checked={formData.required}
                                onCheckedChange={(checked) => setFormData({...formData, required: checked})}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label>Durchsuchbar</Label>
                            <Switch
                                checked={formData.searchable}
                                onCheckedChange={(checked) => setFormData({...formData, searchable: checked})}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label>In Asset-Liste anzeigen</Label>
                            <Switch
                                checked={formData.show_in_list}
                                onCheckedChange={(checked) => setFormData({...formData, show_in_list: checked})}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label>Aktiv</Label>
                            <Switch
                                checked={formData.is_active}
                                onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Abbrechen
                        </Button>
                        <Button type="submit" disabled={saveMutation.isPending}>
                            {saveMutation.isPending ? 'Speichert...' : 'Speichern'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}