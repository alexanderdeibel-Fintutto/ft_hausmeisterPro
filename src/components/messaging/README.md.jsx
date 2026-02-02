# Cross-App Kommunikationssystem

## Übersicht
Ein vollständiges Messaging-System für Cross-App-Kommunikation im FinTuttO-Ökosystem (HausmeisterPro, MieterApp, Vermietify).

## Architektur
- **Backend**: Supabase (Datenbank + Realtime)
- **Frontend**: React-Komponenten
- **Daten**: Alle Messaging-Daten in Supabase (NICHT in Base44 Entities)

## Komponenten

### 1. Services (`components/services/messaging.js`)
Zentrale Service-Schicht für alle Messaging-Operationen:
- `getMyConversations()` - Lade alle Conversations des Users
- `getConversationById(id)` - Lade eine spezifische Conversation
- `getMessages(conversationId)` - Lade Messages einer Conversation
- `sendMessage(conversationId, content, type)` - Sende Nachricht
- `createConversation(data)` - Erstelle neue Conversation
- `subscribeToMessages(conversationId, callback)` - Realtime Updates
- `subscribeToNotifications(userId, callback)` - Realtime Benachrichtigungen

### 2. UI-Komponenten

#### `ConversationList.jsx`
Liste aller Conversations mit Filtern:
- Filter: all, direct, task, building
- Unread-Counter
- Conversation-Type-Badges
- Responsive Design

#### `ChatView.jsx`
Chat-Interface für eine Conversation:
- Message-Anzeige (Text + Bilder)
- Realtime Updates
- Bild-Upload
- Read-Status
- Mobile Back-Button

#### `NotificationBell.jsx`
Benachrichtigungs-Glocke in der Navigation:
- Unread-Counter-Badge
- Dropdown mit Benachrichtigungen
- Realtime Updates
- Navigation zu Conversations/Tasks

### 3. Page (`pages/Messages.js`)
Hauptseite für Messaging:
- Responsive Layout (Mobile/Desktop)
- ConversationList + ChatView
- URL-Parameter-Support (`?conversation=xxx`)

## Supabase-Tabellen

### `conversations`
```sql
- id (uuid, PK)
- title (text)
- conversation_type (text) - direct, task, building, group
- source_app (text) - hausmeisterpro, mietrecht, core
- sender_app (text) - für Cross-App
- task_id (text, optional)
- building_id (text, optional)
- created_at (timestamp)
- updated_at (timestamp)
- last_message_at (timestamp)
```

### `conversation_participants`
```sql
- id (uuid, PK)
- conversation_id (uuid, FK)
- user_id (uuid, FK)
- role (text) - member, admin
- joined_at (timestamp)
- last_read_at (timestamp)
```

### `messages`
```sql
- id (uuid, PK)
- conversation_id (uuid, FK)
- sender_id (uuid, FK)
- content (text)
- message_type (text) - text, image, system
- image_url (text, optional)
- created_at (timestamp)
- is_read (boolean)
```

### `notifications`
```sql
- id (uuid, PK)
- user_id (uuid, FK)
- notification_type (text) - message, task_created, etc.
- title (text)
- message (text)
- conversation_id (uuid, optional)
- task_id (text, optional)
- is_read (boolean)
- created_at (timestamp)
```

## Integration in die App

### Navigation
Das Messaging-System ist integriert in:
- `RoleAdaptiveNav.jsx` (Desktop-Navigation)
- `BottomNav.jsx` (Mobile-Navigation)
- Alle Benutzerrollen (staff, manager, owner)

### Realtime Features
- Live Message Updates
- Live Notification Updates
- Optimistisches UI (Messages erscheinen sofort)
- Automatisches Scrollen zu neuen Messages

## Verwendung

### Neue Conversation erstellen
```javascript
import { createConversation } from '@/components/services/messaging';

const conversation = await createConversation({
  title: "Task #123",
  conversation_type: "task",
  task_id: "123",
  participant_ids: ["user1-id", "user2-id"]
});
```

### Nachricht senden
```javascript
import { sendMessage } from '@/components/services/messaging';

await sendMessage(conversationId, "Hallo!", "text");
```

### Bild senden
```javascript
import { sendMessage } from '@/components/services/messaging';
import { base44 } from '@/api/base44Client';

const { file_url } = await base44.integrations.Core.UploadFile({ file });
await sendMessage(conversationId, "Siehe Foto", "image", file_url);
```

## Cross-App-Kommunikation

### source_app vs sender_app
- `source_app`: Die App, IN der die Conversation existiert
- `sender_app`: Die App, VON der eine Nachricht kommt

Beispiel: Task in HausmeisterPro, aber Nachricht von MieterApp
```javascript
{
  source_app: "hausmeisterpro",
  sender_app: "mieterapp",
  conversation_type: "task",
  task_id: "123"
}
```

## RLS (Row Level Security)

Supabase RLS Policies sorgen dafür, dass:
- User nur ihre eigenen Conversations sehen
- Messages nur an Conversation-Participants
- Notifications nur an den jeweiligen User

## Nächste Schritte

1. **Supabase Setup**:
   - Tabellen anlegen (SQL oben)
   - RLS Policies aktivieren
   - Realtime für Tabellen aktivieren

2. **Testing**:
   - Conversations erstellen
   - Messages senden
   - Notifications testen
   - Cross-App-Flow testen

3. **Erweiterungen**:
   - Typing-Indicators
   - Message-Reactions
   - File-Attachments
   - Voice-Messages
   - Video-Calls