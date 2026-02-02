import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { orgId } = await req.json();

        if (!orgId) {
            return Response.json({ error: 'orgId required' }, { status: 400 });
        }

        // Check if roles already exist
        const existing = await base44.asServiceRole.entities.AssetRole.filter({ org_id: orgId });
        if (existing.length > 0) {
            return Response.json({ message: 'Roles already initialized', roles: existing });
        }

        // Define default roles
        const defaultRoles = [
            {
                org_id: orgId,
                name: 'admin',
                display_name: 'Administrator',
                description: 'Volle Berechtigungen für alle Asset-Management-Funktionen',
                permissions: {
                    assets: { view: true, create: true, edit: true, delete: true, assign: true },
                    maintenance: { view: true, create: true, edit: true, delete: true },
                    reports: { view: true, export: true },
                    settings: { view: true, edit: true },
                    users: { view: true, manage_roles: true }
                },
                is_active: true
            },
            {
                org_id: orgId,
                name: 'technician',
                display_name: 'Techniker',
                description: 'Kann Assets ansehen, Wartungen durchführen und dokumentieren',
                permissions: {
                    assets: { view: true, create: false, edit: true, delete: false, assign: false },
                    maintenance: { view: true, create: true, edit: true, delete: false },
                    reports: { view: true, export: false },
                    settings: { view: false, edit: false },
                    users: { view: false, manage_roles: false }
                },
                is_active: true
            },
            {
                org_id: orgId,
                name: 'manager',
                display_name: 'Manager',
                description: 'Kann Assets verwalten, Reports erstellen und Zuweisungen vornehmen',
                permissions: {
                    assets: { view: true, create: true, edit: true, delete: false, assign: true },
                    maintenance: { view: true, create: true, edit: false, delete: false },
                    reports: { view: true, export: true },
                    settings: { view: true, edit: false },
                    users: { view: true, manage_roles: false }
                },
                is_active: true
            },
            {
                org_id: orgId,
                name: 'viewer',
                display_name: 'Betrachter',
                description: 'Nur Lesezugriff auf Assets und Reports',
                permissions: {
                    assets: { view: true, create: false, edit: false, delete: false, assign: false },
                    maintenance: { view: true, create: false, edit: false, delete: false },
                    reports: { view: true, export: false },
                    settings: { view: false, edit: false },
                    users: { view: false, manage_roles: false }
                },
                is_active: true
            }
        ];

        // Create roles
        const createdRoles = await Promise.all(
            defaultRoles.map(role => base44.asServiceRole.entities.AssetRole.create(role))
        );

        return Response.json({
            success: true,
            message: 'Default roles created',
            roles: createdRoles
        });

    } catch (error) {
        console.error('Error initializing roles:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});