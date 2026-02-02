import { supabase, getCurrentUser, getPrimaryOrg, getUserProfile } from './supabase';
import { shouldSendNotification, isUserInDoNotDisturb, getDoNotDisturbMode } from './notificationFiltering';

// App-Konfiguration
const APP_CONFIG = {
  messaging: {
    appId: 'hausmeisterpro',
    userType: 'caretaker'
  }
};

// ============================================================================
// CONVERSATIONS
// ============================================================================

/**
 * Meine Conversations laden
 */
export async function getMyConversations({ 
  type = null, 
  buildingId = null,
  limit = 50 
} = {}) {
  const user = await getCurrentUser();
  if (!user) return [];
  
  let query = supabase
    .from('v_my_conversations')
    .select('*')
    .limit(limit);
  
  if (type) query = query.eq('conversation_type', type);
  if (buildingId) query = query.eq('building_id', buildingId);
  
  const { data, error } = await query;
  if (error) {
    console.error('Get Conversations Error:', error);
    return [];
  }
  return data;
}

/**
 * Einzelne Conversation laden
 */
export async function getConversation(conversationId) {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      *,
      conversation_members (
        user_id,
        role,
        user_type,
        user_app
      )
    `)
    .eq('id', conversationId)
    .single();
  
  if (error) {
    console.error('Get Conversation Error:', error);
    return null;
  }
  return data;
}

/**
 * Conversation erstellen (Direct Message)
 */
export async function createDirectConversation(recipientUserId, initialMessage = null) {
  const user = await getCurrentUser();
  const org = await getPrimaryOrg();
  
  // Prüfen ob bereits Conversation existiert
  const { data: existing } = await supabase
    .from('v_my_conversations')
    .select('*')
    .eq('conversation_type', 'direct')
    .contains('member_ids', [recipientUserId]);
  
  if (existing?.length > 0) {
    return { success: true, conversation: existing[0] };
  }
  
  // Neue Conversation erstellen
  const { data: conversation, error } = await supabase
    .from('conversations')
    .insert({
      org_id: org?.id,
      conversation_type: 'direct',
      created_by: user.id,
      source_app: APP_CONFIG.messaging.appId
    })
    .select()
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Members hinzufügen
  const profile = await getUserProfile();
  await supabase.from('conversation_members').insert([
    {
      conversation_id: conversation.id,
      user_id: user.id,
      role: 'owner',
      user_app: APP_CONFIG.messaging.appId,
      user_type: APP_CONFIG.messaging.userType
    },
    {
      conversation_id: conversation.id,
      user_id: recipientUserId,
      role: 'member'
    }
  ]);
  
  // Optional: Erste Nachricht senden
  if (initialMessage) {
    await sendMessage(conversation.id, initialMessage);
  }
  
  return { success: true, conversation };
}

/**
 * Task-Conversation laden
 */
export async function getTaskConversation(taskId) {
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .eq('task_id', taskId)
    .single();
  
  if (error) return null;
  return data;
}

/**
 * Task-Conversation erstellen
 */
export async function createTaskConversation(taskId, taskTitle, buildingId, orgId) {
  const user = await getCurrentUser();
  
  // Check if conversation already exists
  const existing = await getTaskConversation(taskId);
  if (existing) {
    return { success: true, conversation: existing };
  }
  
  // Create new conversation
  const { data: conversation, error } = await supabase
    .from('conversations')
    .insert({
      org_id: orgId,
      task_id: taskId,
      conversation_type: 'task',
      title: `Chat: ${taskTitle}`,
      building_id: buildingId,
      created_by: user.id,
      source_app: APP_CONFIG.messaging.appId
    })
    .select()
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Add creator as member
  const profile = await getUserProfile();
  await supabase.from('conversation_members').insert({
    conversation_id: conversation.id,
    user_id: user.id,
    role: 'owner',
    user_app: APP_CONFIG.messaging.appId,
    user_type: APP_CONFIG.messaging.userType
  });
  
  return { success: true, conversation };
}


// ============================================================================
// MESSAGES
// ============================================================================

/**
 * Nachrichten einer Conversation laden
 */
export async function getMessages(conversationId, { limit = 50, before = null } = {}) {
  let query = supabase
    .from('messages')
    .select(`
      *,
      message_attachments (*),
      reply_to:reply_to_id (
        id, content, sender_name
      )
    `)
    .eq('conversation_id', conversationId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (before) {
    query = query.lt('created_at', before);
  }
  
  const { data, error } = await query;
  if (error) {
    console.error('Get Messages Error:', error);
    return [];
  }
  
  // Als gelesen markieren
  await markConversationRead(conversationId);
  
  return data.reverse(); // Chronologisch
}

/**
 * Nachricht senden (mit Benachrichtigungsfilterung)
 */
export async function sendMessage(conversationId, content, options = {}) {
  const user = await getCurrentUser();
  const profile = await getUserProfile();

  const senderName = profile?.full_name || 
                     `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() ||
                     user.email;

  const messageData = {
    conversation_id: conversationId,
    sender_id: user.id,
    sender_name: senderName,
    sender_type: APP_CONFIG.messaging.userType,
    sender_app: APP_CONFIG.messaging.appId,
    content,
    content_type: options.type || 'text',
    reply_to_id: options.replyTo || null,
    mentions: options.mentions || []
  };

  const { data, error } = await supabase
    .from('messages')
    .insert(messageData)
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  // Anhänge hochladen
  if (options.attachments?.length > 0) {
    for (const file of options.attachments) {
      await uploadMessageAttachment(data.id, file);
    }
  }

  // Benachrichtigungen zu Empfängern senden
  await notifyMessageRecipients(data, conversationId, options);

  return { success: true, message: data };
}

/**
 * Benachrichtigungen an Message-Empfänger senden
 */
async function notifyMessageRecipients(message, conversationId, options) {
  try {
    // Alle Conversation Members laden
    const { data: members } = await supabase
      .from('conversation_members')
      .select('user_id, conversation_id')
      .eq('conversation_id', conversationId);

    if (!members) return;

    for (const member of members) {
      if (member.user_id === message.sender_id) continue; // Nicht an Sender

      // User Email laden
      const { data: userData } = await supabase
        .from('users')
        .select('email')
        .eq('id', member.user_id)
        .single();

      if (!userData) continue;

      // Check DND
      const inDnd = await isUserInDoNotDisturb(userData.email);
      if (inDnd) {
        const dndMode = await getDoNotDisturbMode(userData.email);
        if (dndMode === 'all') continue; // Skip if DND is in "all" mode
      }

      // Check notification preferences
      const shouldSendPush = await shouldSendNotification(
        userData.email,
        'message',
        'push'
      );
      const shouldSendEmail = await shouldSendNotification(
        userData.email,
        'message',
        'email'
      );

      // Create notification
      if (shouldSendPush || shouldSendEmail) {
        await supabase.from('notifications').insert({
          user_id: member.user_id,
          user_email: userData.email,
          type: 'message',
          title: `Neue Nachricht von ${message.sender_name}`,
          message: message.content.substring(0, 100),
          related_entity_type: 'conversation',
          related_entity_id: conversationId,
          send_email: shouldSendEmail,
          send_push: shouldSendPush
        });
      }
    }
  } catch (error) {
    console.error('Error notifying message recipients:', error);
  }
}

/**
 * Nachricht mit Bild senden
 */
export async function sendImageMessage(conversationId, file, caption = '') {
  const user = await getCurrentUser();
  
  // Bild hochladen
  const fileName = `messages/${conversationId}/${Date.now()}_${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(fileName, file);
  
  if (uploadError) return { success: false, error: uploadError.message };
  
  const { data: { publicUrl } } = supabase.storage
    .from('documents')
    .getPublicUrl(fileName);
  
  // Nachricht mit Attachment erstellen
  const profile = await getUserProfile();
  const senderName = profile?.full_name || user.email;
  
  const { data: message, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      sender_name: senderName,
      sender_type: APP_CONFIG.messaging.userType,
      content: caption || 'Bild',
      content_type: 'image',
      sender_app: APP_CONFIG.messaging.appId
    })
    .select()
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Attachment-Eintrag
  await supabase.from('message_attachments').insert({
    message_id: message.id,
    file_url: publicUrl,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    attachment_type: 'image'
  });
  
  return { success: true, message };
}

/**
 * Conversation als gelesen markieren
 */
export async function markConversationRead(conversationId) {
  const user = await getCurrentUser();
  if (!user) return;
  
  await supabase
    .from('conversation_members')
    .update({ 
      last_read_at: new Date().toISOString(),
      unread_count: 0
    })
    .eq('conversation_id', conversationId)
    .eq('user_id', user.id);
}

/**
 * Anhang zu Nachricht hochladen
 */
async function uploadMessageAttachment(messageId, file) {
  const fileName = `attachments/${messageId}/${Date.now()}_${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(fileName, file);
  
  if (uploadError) throw uploadError;
  
  const { data: { publicUrl } } = supabase.storage
    .from('documents')
    .getPublicUrl(fileName);
  
  await supabase.from('message_attachments').insert({
    message_id: messageId,
    file_url: publicUrl,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    attachment_type: file.type.startsWith('image/') ? 'image' : 'file'
  });
}


// ============================================================================
// NOTIFICATIONS
// ============================================================================

/**
 * Ungelesene Notifications laden
 */
export async function getUnreadNotifications() {
  const { data, error } = await supabase
    .from('v_my_unread_notifications')
    .select('*')
    .limit(50);
  
  if (error) return [];
  return data;
}

/**
 * Alle Notifications laden
 */
export async function getAllNotifications(limit = 50) {
  const user = await getCurrentUser();
  if (!user) return [];
  
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (error) return [];
  return data;
}

/**
 * Notification als gelesen markieren
 */
export async function markNotificationRead(notificationId) {
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId);
}

/**
 * Alle Notifications als gelesen markieren
 */
export async function markAllNotificationsRead() {
  const user = await getCurrentUser();
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .is('read_at', null);
}


// ============================================================================
// REALTIME SUBSCRIPTIONS
// ============================================================================

/**
 * Auf neue Nachrichten in Conversation subscriben
 */
export function subscribeToConversation(conversationId, callback) {
  return supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}

/**
 * Auf neue Notifications subscriben
 */
export function subscribeToNotifications(userId, callback) {
  return supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}

/**
 * Auf Conversation-Updates subscriben (Typing Indicator, Status)
 */
export function subscribeToConversationUpdates(conversationId, callback) {
  return supabase
    .channel(`conversation:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'conversations',
        filter: `id=eq.${conversationId}`
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}


// ============================================================================
// TASKS MIT KOMMUNIKATION
// ============================================================================

/**
 * Schadensmeldung erstellen (mit automatischer Conversation)
 */
export async function createDamageReport({
  buildingId,
  unitId,
  title,
  description,
  priority = 'normal',
  photos = []
}) {
  const user = await getCurrentUser();
  const org = await getPrimaryOrg();
  
  // Task erstellen (Trigger erstellt automatisch Conversation!)
  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      org_id: org?.id,
      building_id: buildingId,
      unit_id: unitId,
      title,
      description,
      task_type: 'damage_report',
      priority,
      status: 'open',
      source_app: APP_CONFIG.messaging.appId,
      created_by: user.id,
      reported_by: user.id,
      reported_by_type: APP_CONFIG.messaging.userType
    })
    .select('*, conversations(*)')
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Fotos hochladen
  if (photos.length > 0) {
    for (const photo of photos) {
      await addTaskPhoto(task.id, photo, 'damage');
    }
  }
  
  // Task-Watcher hinzufügen
  await supabase.from('task_watchers').insert({
    task_id: task.id,
    user_id: user.id,
    watch_reason: 'creator',
    user_app: APP_CONFIG.messaging.appId,
    user_type: APP_CONFIG.messaging.userType
  });
  
  return { success: true, task };
}

/**
 * Task-Status ändern (mit Notification)
 */
export async function updateTaskStatus(taskId, newStatus, comment = null) {
  const { error } = await supabase.rpc('update_task_status', {
    p_task_id: taskId,
    p_new_status: newStatus,
    p_comment: comment
  });
  
  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Foto zu Task hinzufügen
 */
async function addTaskPhoto(taskId, file, photoType = 'general') {
  const fileName = `tasks/${taskId}/${Date.now()}_${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(fileName, file);
  
  if (uploadError) throw uploadError;
  
  const { data: { publicUrl } } = supabase.storage
    .from('documents')
    .getPublicUrl(fileName);
  
  await supabase.from('task_photos').insert({
    task_id: taskId,
    photo_url: publicUrl,
    file_name: file.name,
    photo_type: photoType
  });
}

/**
 * Task-Watcher werden
 */
export async function watchTask(taskId) {
  const user = await getCurrentUser();
  
  await supabase.from('task_watchers').insert({
    task_id: taskId,
    user_id: user.id,
    watch_reason: 'manual',
    user_app: APP_CONFIG.messaging.appId,
    user_type: APP_CONFIG.messaging.userType
  });
}

/**
 * Task nicht mehr beobachten
 */
export async function unwatchTask(taskId) {
  const user = await getCurrentUser();
  
  await supabase
    .from('task_watchers')
    .delete()
    .eq('task_id', taskId)
    .eq('user_id', user.id);
}


// ============================================================================
// TYPING INDICATORS & REACTIONS
// ============================================================================

/**
 * Typing indicator aktualisieren
 */
export async function updateTypingIndicator(conversationId, isTyping) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('conversation_typing')
      .upsert({
        conversation_id: conversationId,
        user_id: user.id,
        is_typing: isTyping,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'conversation_id,user_id'
      });

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error updating typing indicator:', error);
    throw error;
  }
}

/**
 * Subscribe to typing indicators
 */
export function subscribeToTyping(conversationId, callback) {
  return supabase
    .channel(`typing:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'conversation_typing',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => {
        callback(payload);
      }
    )
    .subscribe();
}

/**
 * Add reaction to message
 */
export async function addReaction(messageId, emoji) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('message_reactions')
      .insert({
        message_id: messageId,
        user_id: user.id,
        emoji: emoji
      });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error adding reaction:', error);
    throw error;
  }
}

/**
 * Remove reaction from message
 */
export async function removeReaction(messageId, emoji) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('message_reactions')
      .delete()
      .match({
        message_id: messageId,
        user_id: user.id,
        emoji: emoji
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error removing reaction:', error);
    throw error;
  }
}

/**
 * Get reactions for messages
 */
export async function getMessageReactions(messageIds) {
  try {
    const { data, error } = await supabase
      .from('message_reactions')
      .select('*')
      .in('message_id', messageIds);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting reactions:', error);
    return [];
  }
}