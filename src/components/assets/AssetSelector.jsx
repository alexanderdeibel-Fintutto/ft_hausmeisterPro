import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, Box, Check } from 'lucide-react';

export default function AssetSelector({ onSelect, selectedAssets = [], multiple = true }) {
    const { selectedOrgId } = useOrg();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(selectedAssets);

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets', selectedOrgId],
        queryFn: () => base44.entities.Asset.filter({ 
            org_id: selectedOrgId, 
            status: 'available' 
        }),
        enabled: !!selectedOrgId && open
    });

    const filteredAssets = assets.filter(asset =>
        asset.name.toLowerCase().includes(search.toLowerCase()) ||
        asset.serial_number?.toLowerCase().includes(search.toLowerCase())
    );

    const handleSelect = (asset) => {
        if (multiple) {
            const isSelected = selected.some(s => s.id === asset.id);
            const newSelected = isSelected
                ? selected.filter(s => s.id !== asset.id)
                : [...selected, asset];
            setSelected(newSelected);
        } else {
            setSelected([asset]);
            onSelect([asset]);
            setOpen(false);
        }
    };

    const handleConfirm = () => {
        onSelect(selected);
        setOpen(false);
    };

    return (
        <>
            <div className="space-y-2">
                <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setOpen(true)}
                    className="w-full"
                >
                    <Box className="w-4 h-4 mr-2" />
                    Assets auswählen ({selected.length})
                </Button>
                {selected.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {selected.map(asset => (
                            <Badge key={asset.id} variant="outline">
                                {asset.name}
                            </Badge>
                        ))}
                    </div>
                )}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Assets auswählen</DialogTitle>
                    </DialogHeader>

                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Asset suchen..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2">
                        {isLoading ? (
                            <div className="text-center py-8">
                                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : filteredAssets.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                Keine verfügbaren Assets gefunden
                            </div>
                        ) : (
                            filteredAssets.map(asset => {
                                const isSelected = selected.some(s => s.id === asset.id);
                                return (
                                    <div
                                        key={asset.id}
                                        onClick={() => handleSelect(asset)}
                                        className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                                            isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="font-medium">{asset.name}</div>
                                                <div className="text-sm text-gray-600">
                                                    {asset.manufacturer} {asset.model}
                                                </div>
                                                {asset.current_location && (
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        📍 {asset.current_location}
                                                    </div>
                                                )}
                                            </div>
                                            {isSelected && (
                                                <Check className="w-5 h-5 text-blue-600" />
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {multiple && (
                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button variant="outline" onClick={() => setOpen(false)}>
                                Abbrechen
                            </Button>
                            <Button onClick={handleConfirm}>
                                {selected.length} Asset{selected.length !== 1 ? 's' : ''} auswählen
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}