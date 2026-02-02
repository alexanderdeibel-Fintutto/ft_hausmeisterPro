import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // Hole alle Assets mit next_maintenance_date
        const assets = await base44.asServiceRole.entities.Asset.filter({});
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const reminders = [];
        const overdueAssets = [];
        const upcomingAssets = [];

        for (const asset of assets) {
            if (!asset.next_maintenance_date) continue;

            const maintenanceDate = new Date(asset.next_maintenance_date);
            maintenanceDate.setHours(0, 0, 0, 0);

            const daysUntil = Math.ceil((maintenanceDate - today) / (1000 * 60 * 60 * 24));
            const reminderDays = asset.maintenance_reminder_days || 7;

            // Überfällig
            if (daysUntil < 0) {
                overdueAssets.push({
                    ...asset,
                    daysOverdue: Math.abs(daysUntil)
                });
            }
            // Erinnerung senden
            else if (daysUntil <= reminderDays && daysUntil >= 0) {
                upcomingAssets.push({
                    ...asset,
                    daysUntil
                });

                // Erstelle Benachrichtigung
                try {
                    await base44.asServiceRole.entities.Notification.create({
                        org_id: asset.org_id,
                        user_id: asset.assigned_to || null,
                        type: 'asset_maintenance_reminder',
                        title: `Wartung fällig: ${asset.name}`,
                        message: `Die Wartung für ${asset.name} ist in ${daysUntil} Tag${daysUntil !== 1 ? 'en' : ''} fällig.`,
                        priority: daysUntil <= 2 ? 'high' : 'normal',
                        read: false,
                        metadata: {
                            asset_id: asset.id,
                            maintenance_date: asset.next_maintenance_date,
                            days_until: daysUntil
                        }
                    });

                    reminders.push({
                        asset_id: asset.id,
                        asset_name: asset.name,
                        days_until: daysUntil
                    });
                } catch (notifError) {
                    console.error('Error creating notification:', notifError);
                }
            }
        }

        return Response.json({
            success: true,
            checked_at: new Date().toISOString(),
            stats: {
                total_assets: assets.length,
                overdue: overdueAssets.length,
                upcoming: upcomingAssets.length,
                reminders_sent: reminders.length
            },
            overdue_assets: overdueAssets.map(a => ({
                id: a.id,
                name: a.name,
                days_overdue: a.daysOverdue
            })),
            upcoming_assets: upcomingAssets.map(a => ({
                id: a.id,
                name: a.name,
                days_until: a.daysUntil
            })),
            reminders_sent: reminders
        });
    } catch (error) {
        console.error('Error checking maintenance reminders:', error);
        return Response.json({ 
            error: error.message,
            success: false 
        }, { status: 500 });
    }
});