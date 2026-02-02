import React, { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Upload, Loader2, CheckCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function EnhancedMeterOCR({ onSuccess, meterType = 'water' }) {
  const [processing, setProcessing] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      videoRef.current.srcObject = mediaStream;
      setStream(mediaStream);
    } catch (error) {
      toast.error('Kamera-Zugriff verweigert');
    }
  };

  const capturePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob(blob => {
      processImage(blob);
    }, 'image/jpeg', 0.9);

    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processImage(file);
    }
  };

  const processImage = async (imageBlob) => {
    setProcessing(true);
    try {
      // Upload image
      const formData = new FormData();
      formData.append('file', imageBlob);
      
      const uploadResult = await base44.integrations.Core.UploadFile({ file: imageBlob });
      const imageUrl = uploadResult.file_url;
      
      setPreview(imageUrl);

      // OCR with AI
      const ocrResult = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere dieses Zählerfoto und extrahiere den aktuellen Zählerstand. Gib nur die Zahl zurück, nichts anderes.`,
        file_urls: [imageUrl],
        response_json_schema: {
          type: 'object',
          properties: {
            reading_value: { type: 'number' },
            confidence: { type: 'string' },
            meter_type_detected: { type: 'string' }
          }
        }
      });

      toast.success(`✅ Zählerstand erkannt: ${ocrResult.reading_value}`);
      onSuccess?.({ 
        ...ocrResult, 
        photo_url: imageUrl,
        meter_type: meterType 
      });
    } catch (error) {
      console.error('OCR failed:', error);
      toast.error('Zähler konnte nicht erkannt werden');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="font-bold text-lg mb-4">📸 Zähler fotografieren</h3>

      {!preview && !stream && (
        <div className="grid grid-cols-2 gap-3">
          <Button onClick={startCamera} className="bg-indigo-600 py-6">
            <Camera className="w-5 h-5 mr-2" />
            Kamera
          </Button>
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            className="py-6"
          >
            <Upload className="w-5 h-5 mr-2" />
            Galerie
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {stream && (
        <div className="space-y-3">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-lg"
          />
          <Button onClick={capturePhoto} className="w-full bg-green-600 py-6">
            <Camera className="w-5 h-5 mr-2" />
            Foto aufnehmen
          </Button>
        </div>
      )}

      {preview && (
        <div className="space-y-4">
          <img src={preview} alt="Zähler" className="w-full rounded-lg" />
          {processing && (
            <div className="flex items-center justify-center gap-3 p-4 bg-blue-50 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="font-medium">KI analysiert Zählerstand...</span>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}