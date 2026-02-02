import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { assetId, assignedToEmail, purpose, assignedBy } = await req.json();

        if (!assetId || !assignedToEmail) {
            return Response.json({ error: 'assetId and assignedToEmail required' }, { status: 400 });
        }

        // Get asset details
        const asset = await base44.asServiceRole.entities.Asset.get(assetId);
        
        if (!asset) {
            return Response.json({ error: 'Asset not found' }, { status: 404 });
        }

        // Get assignee user
        const users = await base44.asServiceRole.entities.User.list();
        const assignee = users.find(u => u.email === assignedToEmail);

        if (!assignee) {
            return Response.json({ error: 'Assignee not found' }, { status: 404 });
        }

        const notification = {
            title: '📦 Neues Asset zugewiesen',
            body: `${asset.name} wurde Ihnen zugewiesen${purpose ? ` für: ${purpose}` : ''}`,
            data: {
                type: 'asset_assignment',
                assetId: asset.id,
                assetName: asset.name,
                assignedBy,
                purpose,
                url: `/AssetDetail?id=${asset.id}`
            }
        };

        // Send push notification
        try {
            await base44.asServiceRole.functions.invoke('sendPushToUser', {
                userId: assignee.id,
                notification
            });
        } catch (error) {
            console.error('Failed to send push notification:', error);
        }

        // Create in-app notification
        await base44.asServiceRole.entities.Notification.create({
            user_id: assignee.id,
            org_id: asset.org_id,
            type: 'asset_assignment',
            title: notification.title,
            message: notification.body,
            priority: 'high',
            data: notification.data,
            is_read: false
        });

        return Response.json({
            success: true,
            message: 'Notification sent successfully'
        });

    } catch (error) {
        console.error('Error in sendAssetAssignmentNotification:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});