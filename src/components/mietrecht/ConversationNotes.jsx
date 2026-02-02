import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StickyNote, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const colorMap = {
  yellow: 'bg-yellow-100 border-yellow-300',
  green: 'bg-green-100 border-green-300',
  blue: 'bg-blue-100 border-blue-300',
  red: 'bg-red-100 border-red-300',
  purple: 'bg-purple-100 border-purple-300'
};

const colors = ['yellow', 'green', 'blue', 'red', 'purple'];

export default function ConversationNotes({ conversationId }) {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [selectedColor, setSelectedColor] = useState('yellow');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, [conversationId]);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const notesData = await base44.entities.MietrechtNote.filter({
        conversation_id: conversationId,
        user_id: user.id
      }, '-created_date', 50);
      setNotes(notesData);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    try {
      const user = await base44.auth.me();
      await base44.entities.MietrechtNote.create({
        conversation_id: conversationId,
        user_id: user.id,
        content: newNote,
        color: selectedColor
      });
      setNewNote('');
      await loadNotes();
      toast.success('Notiz hinzugefügt');
    } catch (err) {
      toast.error('Fehler beim Hinzufügen');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Notiz löschen?')) return;

    try {
      await base44.entities.MietrechtNote.delete(noteId);
      await loadNotes();
      toast.success('Notiz gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <StickyNote className="w-5 h-5 text-amber-600" />
        Notizen
      </h3>

      {/* Input */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <textarea
              placeholder="Notiz hinzufügen..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              rows="3"
            />
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-6 h-6 rounded-full border-2 ${
                      selectedColor === color ? 'border-gray-800' : 'border-gray-300'
                    } ${colorMap[color]}`}
                    title={color}
                  />
                ))}
              </div>
              <Button
                onClick={handleAddNote}
                disabled={!newNote.trim()}
                size="sm"
                className="bg-amber-600 hover:bg-amber-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Speichern
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes List */}
      <div className="grid gap-3">
        {notes.map(note => (
          <div key={note.id} className={`p-4 rounded-lg border ${colorMap[note.color]}`}>
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm text-gray-700 flex-1">{note.content}</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDeleteNote(note.id)}
                className="text-gray-400 hover:text-red-600 ml-2"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              {format(new Date(note.created_date), 'PPp', { locale: de })}
            </p>
          </div>
        ))}
      </div>

      {!loading && notes.length === 0 && (
        <p className="text-center text-gray-500 text-sm py-4">Keine Notizen yet</p>
      )}
    </div>
  );
}