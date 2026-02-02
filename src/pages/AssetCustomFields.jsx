import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import { useAssetPermissions } from '../components/hooks/useAssetPermissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import AssetPermissionGate from '../components/assets/AssetPermissionGate';
import CustomFieldEditor from '../components/assets/CustomFieldEditor';

export default function AssetCustomFields() {
    const { selectedOrgId } = useOrg();
    const { canEditSettings } = useAssetPermissions();
    const queryClient = useQueryClient();
    const [showEditor, setShowEditor] = useState(false);
    const [editingField, setEditingField] = useState(null);

    const { data: customFields = [], isLoading } = useQuery({
        queryKey: ['asset-custom-fields', selectedOrgId],
        queryFn: () => base44.entities.AssetCustomField.filter({ org_id: selectedOrgId }, 'order'),
        enabled: !!selectedOrgId
    });

    const deleteMutation = useMutation({
        mutationFn: (fieldId) => base44.entities.AssetCustomField.delete(fieldId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset-custom-fields'] });
            toast.success('Feld gelöscht');
        }
    });

    const fieldTypeLabels = {
        text: 'Text',
        number: 'Zahl',
        date: 'Datum',
        select: 'Auswahl',
        checkbox: 'Checkbox',
        textarea: 'Textfeld'
    };

    if (!canEditSettings) {
        return <AssetPermissionGate category="settings" action="edit" />;
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-gray-600">Lade Felder...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Benutzerdefinierte Felder</h1>
                        <p className="text-gray-600 mt-1">Eigene Felder für Asset-Verwaltung definieren</p>
                    </div>
                    <Button onClick={() => { setEditingField(null); setShowEditor(true); }}>
                        <Plus className="w-4 h-4 mr-2" />
                        Neues Feld
                    </Button>
                </div>

                {customFields.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <div className="text-gray-300 mb-4">
                                <GripVertical className="w-16 h-16 mx-auto" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Keine benutzerdefinierten Felder
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Erstellen Sie eigene Felder für Ihre Asset-Verwaltung
                            </p>
                            <Button onClick={() => setShowEditor(true)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Erstes Feld erstellen
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {customFields.map((field) => (
                            <Card key={field.id}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3 flex-1">
                                            <GripVertical className="w-5 h-5 text-gray-400 mt-1" />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-semibold text-gray-900">
                                                        {field.display_name}
                                                    </h3>
                                                    <Badge variant="outline" className="text-xs">
                                                        {fieldTypeLabels[field.field_type]}
                                                    </Badge>
                                                    {field.required && (
                                                        <Badge className="bg-red-100 text-red-800 text-xs">
                                                            Pflichtfeld
                                                        </Badge>
                                                    )}
                                                    {field.searchable && (
                                                        <Badge className="bg-blue-100 text-blue-800 text-xs">
                                                            Durchsuchbar
                                                        </Badge>
                                                    )}
                                                    {field.show_in_list && (
                                                        <Badge className="bg-green-100 text-green-800 text-xs">
                                                            In Liste
                                                        </Badge>
                                                    )}
                                                    {!field.is_active && (
                                                        <Badge variant="secondary" className="text-xs">
                                                            Inaktiv
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    Feldname: <code className="bg-gray-100 px-1 rounded">
                                                        {field.field_name}
                                                    </code>
                                                </p>
                                                {field.field_type === 'select' && field.options && (
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Optionen: {field.options.join(', ')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => { setEditingField(field); setShowEditor(true); }}
                                            >
                                                <Edit className="w-3 h-3" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm('Feld wirklich löschen? Alle gespeicherten Daten gehen verloren.')) {
                                                        deleteMutation.mutate(field.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <CustomFieldEditor
                    open={showEditor}
                    onClose={() => { setShowEditor(false); setEditingField(null); }}
                    field={editingField}
                    orgId={selectedOrgId}
                />
            </div>
        </div>
    );
}