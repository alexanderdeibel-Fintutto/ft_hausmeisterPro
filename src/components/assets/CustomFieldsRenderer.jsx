import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function CustomFieldsRenderer({ orgId, values, onChange }) {
    const { data: customFields = [] } = useQuery({
        queryKey: ['asset-custom-fields', orgId],
        queryFn: () => base44.entities.AssetCustomField.filter({ 
            org_id: orgId, 
            is_active: true 
        }, 'order'),
        enabled: !!orgId
    });

    const handleFieldChange = (fieldName, value) => {
        onChange({
            ...values,
            [fieldName]: value
        });
    };

    if (customFields.length === 0) return null;

    return (
        <div className="space-y-4 border-t pt-4">
            <h3 className="font-medium text-gray-900">Zusätzliche Felder</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customFields.map((field) => (
                    <div key={field.id} className="space-y-2">
                        <Label>
                            {field.display_name}
                            {field.required && <span className="text-red-500 ml-1">*</span>}
                        </Label>
                        {field.field_type === 'text' && (
                            <Input
                                value={values[field.field_name] || ''}
                                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                                required={field.required}
                            />
                        )}
                        {field.field_type === 'textarea' && (
                            <Textarea
                                value={values[field.field_name] || ''}
                                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                                required={field.required}
                                rows={3}
                            />
                        )}
                        {field.field_type === 'number' && (
                            <Input
                                type="number"
                                value={values[field.field_name] || ''}
                                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                                required={field.required}
                            />
                        )}
                        {field.field_type === 'date' && (
                            <Input
                                type="date"
                                value={values[field.field_name] || ''}
                                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                                required={field.required}
                            />
                        )}
                        {field.field_type === 'select' && (
                            <Select
                                value={values[field.field_name] || ''}
                                onValueChange={(value) => handleFieldChange(field.field_name, value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Bitte wählen" />
                                </SelectTrigger>
                                <SelectContent>
                                    {field.options?.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                        {field.field_type === 'checkbox' && (
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={values[field.field_name] === true}
                                    onCheckedChange={(checked) => handleFieldChange(field.field_name, checked)}
                                />
                                <span className="text-sm text-gray-600">
                                    {values[field.field_name] ? 'Ja' : 'Nein'}
                                </span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}