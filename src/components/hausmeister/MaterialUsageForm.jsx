import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '../services/supabase';
import { toast } from 'sonner';

export default function MaterialUsageForm({ taskId }) {
    const [materials, setMaterials] = useState([]);
    const [newMaterial, setNewMaterial] = useState({
        material_name: '',
        quantity: '',
        unit: 'Stk'
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        if (taskId) {
            loadMaterials();
        }
    }, [taskId]);

    const loadMaterials = async () => {
        try {
            setError(null);
            const { data, error: queryError } = await supabase
                .from('task_materials')
                .select('*')
                .eq('task_id', taskId)
                .order('created_at', { ascending: false });

            if (queryError) throw queryError;
            setMaterials(data || []);
        } catch (error) {
            console.error('Error loading materials:', error);
            setError('Fehler beim Laden von Material');
            toast.error('Fehler beim Laden von Material');
        }
    };

    const addMaterial = async () => {
        if (!newMaterial.material_name || !newMaterial.quantity) {
            toast.error('Bitte alle Felder ausfüllen');
            return;
        }

        try {
            setError(null);
            const { error: insertError } = await supabase
                .from('task_materials')
                .insert([{
                    task_id: taskId,
                    material_name: newMaterial.material_name,
                    quantity: parseFloat(newMaterial.quantity),
                    unit: newMaterial.unit
                }]);

            if (insertError) throw insertError;

            setNewMaterial({ material_name: '', quantity: '', unit: 'Stk' });
            toast.success('Material hinzugefügt');
            loadMaterials();
        } catch (error) {
            console.error('Error adding material:', error);
            setError('Fehler beim Hinzufügen');
            toast.error('Fehler beim Hinzufügen');
        }
    };

    const deleteMaterial = async (materialId) => {
        try {
            setError(null);
            const { error: deleteError } = await supabase
                .from('task_materials')
                .delete()
                .eq('id', materialId);

            if (deleteError) throw deleteError;

            toast.success('Material entfernt');
            loadMaterials();
        } catch (error) {
            console.error('Error deleting material:', error);
            setError('Fehler beim Löschen');
            toast.error('Fehler beim Löschen');
        }
    };

    return (
        <Card className="p-4">
            {error && (
                <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-700">
                    {error}
                </div>
            )}
            <h3 className="font-semibold text-gray-900 mb-4">Verwendetes Material</h3>

            {/* Existing Materials */}
            {materials.length > 0 && (
                <div className="space-y-2 mb-4">
                    {materials.map((material) => (
                        <div key={material.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <div>
                                <p className="font-medium text-sm">{material.material_name}</p>
                                <p className="text-xs text-gray-600">
                                    {material.quantity} {material.unit}
                                </p>
                            </div>
                            <button
                                onClick={() => deleteMaterial(material.id)}
                                className="text-red-500 hover:text-red-700"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Add New Material */}
            <div className="space-y-2">
                <Input
                    placeholder="Material (z.B. Schrauben)"
                    value={newMaterial.material_name}
                    onChange={(e) => setNewMaterial({ ...newMaterial, material_name: e.target.value })}
                />
                <div className="flex gap-2">
                    <Input
                        type="number"
                        placeholder="Menge"
                        value={newMaterial.quantity}
                        onChange={(e) => setNewMaterial({ ...newMaterial, quantity: e.target.value })}
                        className="flex-1"
                    />
                    <select
                        value={newMaterial.unit}
                        onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                    >
                        <option value="Stk">Stk</option>
                        <option value="m">m</option>
                        <option value="kg">kg</option>
                        <option value="L">L</option>
                    </select>
                </div>
                <Button
                    onClick={addMaterial}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Material hinzufügen
                </Button>
            </div>
        </Card>
    );
}