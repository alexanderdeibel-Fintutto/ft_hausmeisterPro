import { supabase, getCurrentUser } from './supabase';

/**
 * Check if notification should be sent based on user preferences
 */
export async function shouldSendNotification(userEmail, notificationType, channel = 'push') {
  try {
    // Get user preferences
    const { data: preferences } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_email', userEmail)
      .eq('notification_type', notificationType)
      .single();

    if (!preferences) return true; // Default: send if no preference set

    // Check channel preference
    const channelEnabled = {
      push: preferences.push_enabled,
      email: preferences.email_enabled,
      in_app: preferences.in_app_enabled
    }[channel];

    if (!channelEnabled) return false;

    // Check quiet hours
    if (preferences.quiet_hours_enabled) {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const startTime = preferences.quiet_hours_start;
      const endTime = preferences.quiet_hours_end;

      if (isInQuietHours(currentTime, startTime, endTime)) {
        return false; // Don't send during quiet hours
      }
    }

    return true;
  } catch (error) {
    console.error('Error checking notification preference:', error);
    return true; // Default: send on error
  }
}

/**
 * Check if user is in Do Not Disturb mode
 */
export async function isUserInDoNotDisturb(userEmail) {
  try {
    const { data: dnd } = await supabase
      .from('do_not_disturb')
      .select('*')
      .eq('user_email', userEmail)
      .single();

    if (!dnd || !dnd.enabled) return false;

    // Check if DND has expired
    if (dnd.enabled_until) {
      const now = new Date();
      const until = new Date(dnd.enabled_until);
      if (now > until) {
        // Auto-disable
        await supabase
          .from('do_not_disturb')
          .update({ enabled: false })
          .eq('id', dnd.id);
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('Error checking DND status:', error);
    return false;
  }
}

/**
 * Get DND mode (all or priority_only)
 */
export async function getDoNotDisturbMode(userEmail) {
  try {
    const { data: dnd } = await supabase
      .from('do_not_disturb')
      .select('mode')
      .eq('user_email', userEmail)
      .eq('enabled', true)
      .single();

    return dnd?.mode || 'off';
  } catch (error) {
    console.error('Error getting DND mode:', error);
    return 'off';
  }
}

/**
 * Check if time is in quiet hours (handling edge cases like 22:00-08:00)
 */
function isInQuietHours(currentTime, startTime, endTime) {
  if (!startTime || !endTime) return false;

  const current = timeToMinutes(currentTime);
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  if (start < end) {
    return current >= start && current < end;
  } else {
    // Overnight range (e.g., 22:00-08:00)
    return current >= start || current < end;
  }
}

/**
 * Convert HH:MM to minutes since midnight
 */
function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Get notification type from action
 */
export function getNotificationTypeFromAction(action) {
  const typeMap = {
    message_sent: 'message',
    message_received: 'message',
    task_assigned: 'task_assignment',
    task_status_changed: 'status_change',
    task_updated: 'task_update',
    mentioned: 'mention',
    deadline_approaching: 'deadline_reminder'
  };

  return typeMap[action] || 'task_update';
}