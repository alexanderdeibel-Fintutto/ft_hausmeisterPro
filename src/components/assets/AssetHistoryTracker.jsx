import { base44 } from '@/api/base44Client';

export async function logAssetChange({
    orgId,
    assetId,
    changeType,
    fieldName = null,
    oldValue = null,
    newValue = null,
    description = null,
    userId,
    metadata = null
}) {
    try {
        await base44.entities.AssetHistory.create({
            org_id: orgId,
            asset_id: assetId,
            change_type: changeType,
            field_name: fieldName,
            old_value: oldValue ? String(oldValue) : null,
            new_value: newValue ? String(newValue) : null,
            changed_by: userId,
            changed_at: new Date().toISOString(),
            description,
            metadata
        });
    } catch (error) {
        console.error('Failed to log asset change:', error);
    }
}