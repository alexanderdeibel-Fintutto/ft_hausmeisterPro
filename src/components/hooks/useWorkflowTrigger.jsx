import { base44 } from '@/api/base44Client';

export function useWorkflowTrigger() {
    
    const triggerOnComment = async (taskId, commentData) => {
        try {
            await base44.functions.invoke('triggerWorkflowOnComment', {
                commentId: commentData.id,
                taskId,
                commentData
            });
        } catch (error) {
            console.error('Failed to trigger comment workflow:', error);
        }
    };

    const triggerOnMilestone = async (projectId, milestoneData) => {
        try {
            await base44.functions.invoke('triggerWorkflowOnMilestone', {
                milestoneId: milestoneData.id,
                projectId,
                milestoneData
            });
        } catch (error) {
            console.error('Failed to trigger milestone workflow:', error);
        }
    };

    const triggerOnTeamMember = async (seatId, orgId, memberData) => {
        try {
            await base44.functions.invoke('triggerWorkflowOnTeamMember', {
                seatId,
                orgId,
                memberData
            });
        } catch (error) {
            console.error('Failed to trigger team member workflow:', error);
        }
    };

    const triggerOnTaskUpdate = async (entityType, entityId, oldData, newData) => {
        try {
            await base44.functions.invoke('executeWorkflow', {
                entityType,
                entityId,
                oldData,
                newData
            });
        } catch (error) {
            console.error('Failed to trigger task update workflow:', error);
        }
    };

    return {
        triggerOnComment,
        triggerOnMilestone,
        triggerOnTeamMember,
        triggerOnTaskUpdate
    };
}