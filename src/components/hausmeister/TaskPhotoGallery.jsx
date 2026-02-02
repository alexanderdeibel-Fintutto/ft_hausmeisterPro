import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, X } from 'lucide-react';
import { supabase } from '../services/supabase';
import { toast } from 'sonner';

export default function TaskPhotoGallery({ taskId }) {
    const [photos, setPhotos] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (taskId) {
            loadPhotos();
        }
    }, [taskId]);

    const loadPhotos = async () => {
        try {
            setError(null);
            const { data, error: queryError } = await supabase
                .from('task_photos')
                .select('*')
                .eq('task_id', taskId)
                .order('created_at', { ascending: false });

            if (queryError) throw queryError;
            setPhotos(data || []);
        } catch (error) {
            console.error('Error loading photos:', error);
            setError('Fehler beim Laden von Fotos');
            toast.error('Fehler beim Laden von Fotos');
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setError(null);
            setUploading(true);
            
            // Upload to Supabase Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${taskId}_${Date.now()}.${fileExt}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('task-photos')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('task-photos')
                .getPublicUrl(fileName);

            // Save to database
            const { error: insertError } = await supabase
                .from('task_photos')
                .insert([{
                    task_id: taskId,
                    photo_url: publicUrl,
                    file_name: file.name
                }]);

            if (insertError) throw insertError;

            toast.success('Foto hochgeladen');
            loadPhotos();
        } catch (error) {
            console.error('Upload error:', error);
            setError('Fehler beim Hochladen');
            toast.error('Fehler beim Hochladen');
        } finally {
            setUploading(false);
        }
    };

    const deletePhoto = async (photoId) => {
        try {
            setError(null);
            const { error: deleteError } = await supabase
                .from('task_photos')
                .delete()
                .eq('id', photoId);

            if (deleteError) throw deleteError;

            toast.success('Foto gelöscht');
            loadPhotos();
        } catch (error) {
            console.error('Delete error:', error);
            setError('Fehler beim Löschen');
            toast.error('Fehler beim Löschen');
        }
    };

    return (
        <Card className="p-4">
            {error && (
                <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-700">
                    {error}
                </div>
            )}
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Fotos</h3>
                <label className="cursor-pointer">
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handlePhotoUpload}
                        disabled={uploading}
                    />
                    <Button
                        type="button"
                        size="sm"
                        disabled={uploading}
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={(e) => e.preventDefault()}
                    >
                        <Camera className="w-4 h-4 mr-2" />
                        {uploading ? 'Lädt...' : 'Foto'}
                    </Button>
                </label>
            </div>

            {photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                    {photos.map((photo) => (
                        <div key={photo.id} className="relative aspect-square">
                            <img
                                src={photo.photo_url}
                                alt="Task photo"
                                className="w-full h-full object-cover rounded-lg"
                            />
                            <button
                                onClick={() => deletePhoto(photo.id)}
                                className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                    Noch keine Fotos
                </p>
            )}
        </Card>
    );
}