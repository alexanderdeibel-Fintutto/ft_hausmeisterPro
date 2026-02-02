import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import useOfflineStorage, { useOfflinePhoto } from '../components/hooks/useOfflineStorage';
import { base44 } from '@/api/base44Client';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { KIFloatingButton } from '../components/integrations/ki';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Camera, Trash2, Wifi } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function CapturePhoto() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    const { isOnline } = useOfflineStorage();
    const { savePhoto } = useOfflinePhoto();
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    
    const [photos, setPhotos] = useState([]);
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('general');
    const [saving, setSaving] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);

    const categories = [
        { value: 'general', label: 'Allgemein' },
        { value: 'damage', label: 'Schaden' },
        { value: 'before_after', label: 'Vorher/Nachher' },
        { value: 'inspection', label: 'Inspektion' },
        { value: 'maintenance', label: 'Wartung' }
    ];

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setCameraActive(true);
            }
        } catch (error) {
            console.error('Camera error:', error);
            toast.error('Kamera konnte nicht aktiviert werden');
        }
    };

    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            setCameraActive(false);
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context.drawImage(videoRef.current, 0, 0);
            
            canvasRef.current.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                setPhotos([...photos, { blob, url, id: Date.now() }]);
                toast.success('Foto aufgenommen');
            });
        }
    };

    const removePhoto = (id) => {
        setPhotos(photos.filter(p => p.id !== id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (photos.length === 0) {
            toast.error('Bitte mindestens ein Foto hinzufügen');
            return;
        }

        try {
            setSaving(true);
            stopCamera();

            if (isOnline) {
                // Online: direkt hochladen
                for (const photo of photos) {
                    const fileName = `${selectedOrgId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
                    
                    const { error: uploadError } = await supabase.storage
                        .from('facility-photos')
                        .upload(fileName, photo.blob);

                    if (uploadError) throw uploadError;

                    const { data: { publicUrl } } = supabase.storage
                        .from('facility-photos')
                        .getPublicUrl(fileName);

                    const { error: insertError } = await supabase
                        .from('facility_photos')
                        .insert([{
                            org_id: selectedOrgId,
                            photo_url: publicUrl,
                            description: description,
                            category: category,
                            uploaded_by: user?.email,
                            created_at: new Date().toISOString()
                        }]);

                    if (insertError) throw insertError;
                }
                toast.success(`${photos.length} Fotos erfasst!`);
            } else {
                // Offline: Lokale Speicherung + Queue
                for (const photo of photos) {
                    await savePhoto(selectedOrgId, photo.blob, description);
                }
                toast.success(`${photos.length} Fotos werden synchronisiert...`);
            }

            navigate(createPageUrl('Capture'));
        } catch (error) {
            console.error('Error saving photos:', error);
            toast.error('Fehler beim Speichern');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 pb-20">
            <HausmeisterHeader />

            <div className="p-4">
                <button 
                    onClick={() => { stopCamera(); navigate(createPageUrl('Capture')); }}
                    className="flex items-center gap-2 text-gray-300 mb-4"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Zurück
                </button>

                <div className="bg-pink-600 p-4 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white mb-2">Fotos</h1>
                            <p className="text-pink-100">Dokumentiere mit Fotos</p>
                        </div>
                        {!isOnline && <Wifi className="w-5 h-5 text-white line-through" />}
                    </div>
                </div>

                <FeatureGate requiredTier="starter" featureName="Foto-Erfassung">
                    <Card className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Kamera */}
                        {!cameraActive ? (
                            <Button
                                type="button"
                                onClick={startCamera}
                                className="w-full h-12 bg-pink-600 hover:bg-pink-700"
                            >
                                <Camera className="w-5 h-5 mr-2" />
                                Kamera starten
                            </Button>
                        ) : (
                            <div className="space-y-3">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    className="w-full rounded-lg bg-black"
                                />
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        onClick={capturePhoto}
                                        className="flex-1 bg-pink-600 hover:bg-pink-700"
                                    >
                                        <Camera className="w-4 h-4 mr-2" />
                                        Aufnahme
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={stopCamera}
                                        variant="outline"
                                        className="flex-1"
                                    >
                                        Schließen
                                    </Button>
                                </div>
                            </div>
                        )}

                        <canvas ref={canvasRef} className="hidden" />

                        {/* Galerievorschau */}
                        {photos.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Fotos ({photos.length})
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {photos.map(photo => (
                                        <div key={photo.id} className="relative">
                                            <img 
                                                src={photo.url} 
                                                alt="preview"
                                                className="w-full h-24 object-cover rounded"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removePhoto(photo.id)}
                                                className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Beschreibung */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Beschreibung
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Was zeigen die Fotos?"
                                className="w-full p-2 border border-gray-300 rounded-md"
                                rows="3"
                            />
                        </div>

                        {/* Kategorie */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kategorie
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {categories.map(cat => (
                                    <option key={cat.value} value={cat.value}>
                                        {cat.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Button
                            type="submit"
                            disabled={saving || photos.length === 0}
                            className="w-full h-12 bg-pink-600 hover:bg-pink-700"
                        >
                            {saving ? 'Wird hochgeladen...' : 'Fotos speichern'}
                        </Button>
                    </form>
                </Card>
                </FeatureGate>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'capture_photo',
                    org_id: selectedOrgId,
                    photos_count: photos.length,
                    category: category
                }}
            />

            <BottomNav />
        </div>
    );
}