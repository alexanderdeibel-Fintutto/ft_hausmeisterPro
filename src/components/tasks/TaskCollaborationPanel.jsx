import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Camera, MessageSquare, Plus, X, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskCollaborationPanel({ taskId, orgId, userId }) {
  const [notes, setNotes] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (taskId) {
      loadCollaborationData();
    }
  }, [taskId]);

  const loadCollaborationData = async () => {
    try {
      const [notesData, photosData] = await Promise.all([
        supabase
          .from('task_notes')
          .select('*, user_profiles(full_name, email)')
          .eq('task_id', taskId)
          .order('created_at', { ascending: false }),
        supabase
          .from('task_photos')
          .select('*, user_profiles(full_name)')
          .eq('task_id', taskId)
          .order('created_at', { ascending: false })
      ]);

      setNotes(notesData.data || []);
      setPhotos(photosData.data || []);
    } catch (error) {
      console.error('Error loading collaboration data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addNote = async () => {
    if (!newNote.trim()) return;

    try {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('id', userId)
        .single();

      const { error } = await supabase
        .from('task_notes')
        .insert({
          task_id: taskId,
          org_id: orgId,
          user_id: userId,
          content: newNote
        });

      if (error) throw error;

      setNewNote('');
      toast.success('Notiz hinzugefügt');
      loadCollaborationData();
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Fehler beim Hinzufügen');
    }
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);

      // Upload to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${taskId}_${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('task-photos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('task-photos')
        .getPublicUrl(fileName);

      // Save to database
      const { error: insertError } = await supabase
        .from('task_photos')
        .insert({
          task_id: taskId,
          org_id: orgId,
          user_id: userId,
          photo_url: publicUrl,
          file_name: file.name
        });

      if (insertError) throw insertError;

      toast.success('Foto hochgeladen');
      loadCollaborationData();
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Fehler beim Upload');
    } finally {
      setUploading(false);
    }
  };

  const deleteNote = async (noteId) => {
    try {
      const { error } = await supabase
        .from('task_notes')
        .delete()
        .eq('id', noteId);

      if (error) throw error;

      toast.success('Notiz gelöscht');
      loadCollaborationData();
    } catch (error) {
      console.error('Error deleting note:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  const deletePhoto = async (photoId) => {
    try {
      const { error } = await supabase
        .from('task_photos')
        .delete()
        .eq('id', photoId);

      if (error) throw error;

      toast.success('Foto gelöscht');
      loadCollaborationData();
    } catch (error) {
      console.error('Error deleting photo:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) return <div className="text-center py-4">Wird geladen...</div>;

  return (
    <div className="space-y-4">
      {/* Notes Section */}
      <Card className="p-4">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Notizen & Kommentare
        </h3>

        <div className="space-y-3 mb-4">
          <Textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Notiz hinzufügen..."
            rows={2}
            className="text-sm"
          />
          <Button
            onClick={addNote}
            disabled={!newNote.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Notiz speichern
          </Button>
        </div>

        {notes.length > 0 ? (
          <div className="space-y-2">
            {notes.map((note) => (
              <div key={note.id} className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm text-gray-900">
                      {note.user_profiles?.full_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(note.created_at).toLocaleDateString('de-DE')} {new Date(note.created_at).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'})}
                    </p>
                  </div>
                  {userId === note.user_id && (
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">Noch keine Notizen</p>
        )}
      </Card>

      {/* Photos Section */}
      <Card className="p-4">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Camera className="w-4 h-4" />
          Fotos
        </h3>

        <div className="mb-4">
          <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={uploadPhoto}
              disabled={uploading}
              className="hidden"
            />
            <Camera className="w-4 h-4" />
            <span className="text-sm font-medium text-gray-700">
              {uploading ? 'Wird hochgeladen...' : 'Foto aufnehmen/hochladen'}
            </span>
          </label>
        </div>

        {photos.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo) => (
              <div key={photo.id} className="relative aspect-square group">
                <img
                  src={photo.photo_url}
                  alt="Task photo"
                  className="w-full h-full object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition rounded-lg flex items-center justify-center gap-2">
                  <button
                    onClick={() => window.open(photo.photo_url, '_blank')}
                    className="hidden group-hover:flex items-center justify-center w-8 h-8 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deletePhoto(photo.id)}
                    className="hidden group-hover:flex items-center justify-center w-8 h-8 bg-red-500 rounded-full text-white hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1 truncate">{photo.user_profiles?.full_name}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">Noch keine Fotos</p>
        )}
      </Card>
    </div>
  );
}