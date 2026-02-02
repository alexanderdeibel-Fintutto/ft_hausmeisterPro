import { base44 } from '@/api/base44Client';

/**
 * Automatische Workflow-Trigger für verschiedene Entity-Änderungen
 */

export async function triggerWorkflowOnEntityUpdate(entityType, entityId, oldData, newData) {
    try {
        await base44.functions.invoke('executeWorkflow', {
            entityType,
            entityId,
            oldData,
            newData
        });
    } catch (error) {
        console.error('Workflow trigger failed:', error);
    }
}

export async function triggerWorkflowOnTaskComplete(taskId, taskData) {
    try {
        await base44.functions.invoke('executeWorkflow', {
            entityType: 'MaintenanceTask',
            entityId: taskId,
            newData: taskData,
            eventType: 'task_completed'
        });
    } catch (error) {
        console.error('Task completion workflow failed:', error);
    }
}

export async function triggerWorkflowOnCustomFieldUpdate(entityType, entityId, fieldName, oldValue, newValue, entityData) {
    try {
        await base44.functions.invoke('executeWorkflow', {
            entityType,
            entityId,
            oldData: { ...entityData, metadata: { ...entityData.metadata, [fieldName]: oldValue } },
            newData: { ...entityData, metadata: { ...entityData.metadata, [fieldName]: newValue } },
            eventType: 'custom_field_updated'
        });
    } catch (error) {
        console.error('Custom field workflow failed:', error);
    }
}