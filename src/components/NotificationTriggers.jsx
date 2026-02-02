import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

// This component uses real-time subscriptions to trigger notifications
export default function NotificationTriggers() {
    useEffect(() => {
        // Subscribe to task assignments
        const unsubscribeAssignments = base44.entities.TaskAssignment.subscribe(async (event) => {
            if (event.type === 'create') {
                const task = await base44.entities.Task.filter({ id: event.data.task_id });
                if (task.length > 0) {
                    await base44.functions.invoke('createNotification', {
                        user_email: event.data.assigned_to_email,
                        type: 'task_assignment',
                        title: 'Neue Task zugewiesen',
                        message: `Ihnen wurde die Task "${task[0].title}" zugewiesen`,
                        related_entity_type: 'Task',
                        related_entity_id: event.data.task_id,
                        send_email: true
                    });
                }
            }
        });

        // Subscribe to task comments
        const unsubscribeComments = base44.entities.TaskComment.subscribe(async (event) => {
            if (event.type === 'create' && event.data.mentions?.length > 0) {
                const task = await base44.entities.Task.filter({ id: event.data.task_id });
                if (task.length > 0) {
                    for (const mentionedEmail of event.data.mentions) {
                        await base44.functions.invoke('createNotification', {
                            user_email: mentionedEmail,
                            type: 'mention',
                            title: 'Sie wurden erwähnt',
                            message: `${event.data.author_email} hat Sie in einem Kommentar zu "${task[0].title}" erwähnt`,
                            related_entity_type: 'Task',
                            related_entity_id: event.data.task_id,
                            send_email: true
                        });
                    }
                }
            }
        });

        // Subscribe to document comments
        const unsubscribeDocComments = base44.entities.DocumentComment.subscribe(async (event) => {
            if (event.type === 'create' && event.data.mentions?.length > 0) {
                const doc = await base44.entities.TeamDocument.filter({ id: event.data.document_id });
                if (doc.length > 0) {
                    for (const mentionedEmail of event.data.mentions) {
                        await base44.functions.invoke('createNotification', {
                            user_email: mentionedEmail,
                            type: 'mention',
                            title: 'Sie wurden erwähnt',
                            message: `${event.data.author_email} hat Sie in einem Kommentar zu "${doc[0].title}" erwähnt`,
                            related_entity_type: 'TeamDocument',
                            related_entity_id: event.data.document_id,
                            send_email: false
                        });
                    }
                }
            }
        });

        // Subscribe to project updates
        const unsubscribeProjects = base44.entities.Project.subscribe(async (event) => {
            if (event.type === 'update') {
                const teamMembers = await base44.entities.TeamMember.filter({ team_id: event.data.team_id });
                const statusChanged = event.data.status !== (event.old_data?.status);
                
                if (statusChanged) {
                    for (const member of teamMembers) {
                        await base44.functions.invoke('createNotification', {
                            user_email: member.user_email,
                            type: 'project_update',
                            title: 'Projekt aktualisiert',
                            message: `Projekt "${event.data.name}" Status: ${event.data.status}`,
                            related_entity_type: 'Project',
                            related_entity_id: event.data.id,
                            send_email: false
                        });
                    }
                }
            }
        });

        return () => {
            unsubscribeAssignments();
            unsubscribeComments();
            unsubscribeDocComments();
            unsubscribeProjects();
        };
    }, []);

    return null;
}