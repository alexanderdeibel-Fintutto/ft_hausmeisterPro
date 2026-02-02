import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function TaskFilterPanel({ onClose, onApplyFilters, currentFilters }) {
    const [filters, setFilters] = React.useState(currentFilters || {
        priority: 'alle',
        building: 'alle'
    });

    const priorities = [
        { value: 'alle', label: 'Alle Prioritäten', color: 'bg-gray-100' },
        { value: 'notfall', label: 'Notfall', color: 'bg-red-100 text-red-800' },
        { value: 'dringend', label: 'Dringend', color: 'bg-orange-100 text-orange-800' },
        { value: 'normal', label: 'Normal', color: 'bg-blue-100 text-blue-800' }
    ];

    const handleApply = () => {
        onApplyFilters(filters);
        onClose();
    };

    const handleReset = () => {
        const resetFilters = { priority: 'alle', building: 'alle' };
        setFilters(resetFilters);
        onApplyFilters(resetFilters);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
            <Card className="w-full rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto animate-slide-up">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Filter</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Priority Filter */}
                <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Priorität</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {priorities.map((priority) => (
                            <button
                                key={priority.value}
                                onClick={() => setFilters({ ...filters, priority: priority.value })}
                                className={`p-3 rounded-lg border-2 transition-all ${
                                    filters.priority === priority.value
                                        ? 'border-emerald-600 bg-emerald-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <Badge className={priority.color}>{priority.label}</Badge>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        onClick={handleReset}
                        className="flex-1"
                    >
                        Zurücksetzen
                    </Button>
                    <Button
                        onClick={handleApply}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                        Anwenden
                    </Button>
                </div>
            </Card>
        </div>
    );
}