import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, ScanLine } from 'lucide-react';
import MobileAssetCard from './MobileAssetCard';
import { useAssetPermissions } from '../hooks/useAssetPermissions';

export default function MobileAssetList({ showScanner }) {
    const { selectedOrgId } = useOrg();
    const { canViewAssets } = useAssetPermissions();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['mobile-assets', selectedOrgId, statusFilter],
        queryFn: async () => {
            let query = { org_id: selectedOrgId };
            if (statusFilter !== 'all') query.status = statusFilter;
            return await base44.entities.Asset.filter(query, '-updated_date', 20);
        },
        enabled: !!selectedOrgId && canViewAssets
    });

    const filteredAssets = assets.filter(asset =>
        asset.name?.toLowerCase().includes(search.toLowerCase()) ||
        asset.serial_number?.toLowerCase().includes(search.toLowerCase())
    );

    if (!canViewAssets) {
        return <div className="p-4 text-center text-gray-500">Keine Berechtigung</div>;
    }

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Asset suchen..."
                        className="pl-10"
                    />
                </div>
                <Button size="icon" variant="outline" onClick={showScanner}>
                    <ScanLine className="w-4 h-4" />
                </Button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
                {['all', 'available', 'in_use', 'maintenance', 'broken'].map(status => (
                    <Button
                        key={status}
                        size="sm"
                        variant={statusFilter === status ? 'default' : 'outline'}
                        onClick={() => setStatusFilter(status)}
                        className="whitespace-nowrap"
                    >
                        {status === 'all' ? 'Alle' : status}
                    </Button>
                ))}
            </div>

            {isLoading ? (
                <div className="text-center py-8">Lade Assets...</div>
            ) : filteredAssets.length === 0 ? (
                <div className="text-center py-8 text-gray-500">Keine Assets gefunden</div>
            ) : (
                <div className="space-y-3">
                    {filteredAssets.map(asset => (
                        <MobileAssetCard key={asset.id} asset={asset} />
                    ))}
                </div>
            )}
        </div>
    );
}