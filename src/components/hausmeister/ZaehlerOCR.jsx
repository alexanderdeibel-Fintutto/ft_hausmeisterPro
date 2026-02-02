import React, { useState, useRef } from 'react';
import { Camera, Upload, Check, AlertTriangle, RefreshCw, ArrowRight, Wifi } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useOfflineStorage from '../hooks/useOfflineStorage';
import syncQueue from '../services/sync-queue';
import { compressImage } from '../utils/imageCompression';

export default function ZaehlerOCR({ 
  buildingId,
  unitId,
  meterId,
  previousValue,
  previousDate,
  meterType,
  appSource = 'hausmeisterpro',
  onSuccess,
  onError
}) {
  const { isOnline, storage } = useOfflineStorage();
  
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [editedValue, setEditedValue] = useState(null);
  const [offlineMode, setOfflineMode] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);

    try {
      // Komprimieren für schnelleren Upload
      const compressed = await compressImage(file, {
        maxWidth: 1920,
        maxHeight: 1920,
        quality: 0.85
      });

      // Preview
      setImagePreview(compressed.preview);
      setImage(compressed.base64);
      
    } catch (error) {
      console.error('Image processing error:', error);
      if (onError) onError(error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;
    
    setLoading(true);
    setResult(null);

    try {
      if (isOnline) {
        // Online: KI-Analyse mit Backend
        const response = await base44.functions.invoke('analyzeZaehlerImage', {
          image_base64: image,
          meter_type: meterType,
          previous_value: previousValue,
          previous_date: previousDate,
          building_id: buildingId,
          unit_id: unitId,
          meter_id: meterId,
          app_source: appSource
        });

        setResult(response.data);
        setEditedValue(response.data.reading?.value);
        
        if (response.data.success && onSuccess) {
          onSuccess(response.data);
        }
      } else {
        // Offline: Speichern für später Analyse
        const localId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const meterReading = {
          id: localId,
          building_id: buildingId,
          unit_id: unitId,
          meter_id: meterId,
          image_base64: image,
          meter_type: meterType,
          previous_value: previousValue,
          previous_date: previousDate,
          captured_at: new Date().toISOString(),
          status: 'pending_analysis'
        };

        await storage.put('meter_readings', meterReading);
        await syncQueue.addToQueue({
          type: 'meter_reading',
          data: {
            localId,
            ...meterReading
          }
        });

        // Offline-Modus: Manuelles Eingeben
        setOfflineMode(true);
        setResult({
          success: false,
          offline: true,
          reading: { value: null, unit: 'm³' },
          message: 'Im Offline-Modus - Bitte Zählerstand manuell eingeben'
        });
        setEditedValue(null);
      }
    } catch (error) {
      console.error('OCR Error:', error);
      if (onError) onError(error);
    } finally {
      setLoading(false);
    }
  };

  const confirmReading = async () => {
    if (!editedValue) {
      if (onError) onError(new Error('Bitte Zählerstand eingeben'));
      return;
    }

    try {
      if (isOnline && result?.saved_reading_id) {
        const wasEdited = editedValue !== result.reading?.value;
        
        await base44.functions.invoke('confirmMeterReading', {
          reading_id: result.saved_reading_id,
          confirmed_value: editedValue,
          was_manually_corrected: wasEdited
        });

        if (onSuccess) {
          onSuccess({
            ...result,
            reading: { ...result.reading, value: editedValue },
            was_manually_corrected: wasEdited
          });
        }
      } else if (!isOnline) {
        // Offline: Wert lokal speichern + Queue
        const localId = result?.id || `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const meterReading = {
          id: localId,
          building_id: buildingId,
          unit_id: unitId,
          meter_id: meterId,
          confirmed_value: editedValue,
          confirmed_at: new Date().toISOString(),
          meter_type: meterType,
          status: 'confirmed'
        };

        await storage.put('meter_readings', meterReading);
        await syncQueue.addToQueue({
          type: 'meter_reading_confirm',
          data: meterReading
        });

        if (onSuccess) {
          onSuccess({
            ...result,
            reading: { ...result.reading, value: editedValue },
            offline: true
          });
        }
      }
    } catch (error) {
      console.error('Confirm error:', error);
      if (onError) onError(error);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-700">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-emerald-900 rounded-full flex items-center justify-center">
          <Camera className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-100">Zähler fotografieren</h3>
          <p className="text-sm text-gray-400">KI erkennt den Stand automatisch</p>
        </div>
      </div>

      {/* Upload */}
      {!imagePreview && (
        <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center bg-gray-900">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => cameraInputRef.current?.click()}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              <Camera className="w-5 h-5" />
              Foto aufnehmen
            </button>
            
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
            >
              <Upload className="w-5 h-5" />
              Bild hochladen
            </button>
          </div>
          
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleImageSelect}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
          />
          
          <p className="mt-4 text-sm text-gray-500">
            Tipp: Fotografiere den Zähler frontal bei guter Beleuchtung
          </p>
        </div>
      )}

      {/* Preview */}
      {imagePreview && !result && (
        <div className="space-y-4">
          <div className="relative">
            <img 
              src={imagePreview} 
              alt="Zählerfoto" 
              className="w-full rounded-lg max-h-64 object-contain bg-gray-900"
            />
            <button
              onClick={() => {
                setImage(null);
                setImagePreview(null);
              }}
              className="absolute top-2 right-2 p-2 bg-gray-800 rounded-full shadow hover:bg-gray-700"
            >
              <RefreshCw className="w-4 h-4 text-gray-300" />
            </button>
          </div>
          
          <button
            onClick={analyzeImage}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-700"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                KI analysiert...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                Zählerstand erkennen
              </>
            )}
          </button>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-6">
          
          <div className={`p-4 rounded-lg ${
            offlineMode
              ? 'bg-amber-900/30 border border-amber-700'
              : result.reading?.confidence >= 0.8 
              ? 'bg-emerald-900/30 border border-emerald-700' 
              : 'bg-yellow-900/30 border border-yellow-700'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-300">
                  {offlineMode ? 'Zählerstand (Offline)' : 'Erkannter Wert'}
                </span>
                {!isOnline && <Wifi className="w-4 h-4 text-amber-400 line-through" />}
              </div>
              {!offlineMode && (
                <span className={`text-xs px-2 py-1 rounded ${
                  result.reading?.confidence >= 0.8 
                    ? 'bg-emerald-900 text-emerald-300' 
                    : 'bg-yellow-900 text-yellow-300'
                }`}>
                  {result.reading?.confidence_label}
                </span>
              )}
            </div>
            
            <div className="flex items-baseline gap-2">
              <input
                type="number"
                value={editedValue ?? ''}
                onChange={(e) => setEditedValue(parseFloat(e.target.value))}
                className="text-3xl font-bold text-gray-100 bg-gray-800 border-b-2 border-gray-600 focus:border-emerald-500 outline-none w-40 px-2"
                step="0.01"
              />
              <span className="text-xl text-gray-400">{result.reading?.unit}</span>
            </div>
            
            {result.reading?.meter_number && (
              <p className="mt-2 text-sm text-gray-400">
                Zählernummer: {result.reading.meter_number}
              </p>
            )}
          </div>

          {result.plausibility?.consumption !== null && (
            <div className="p-3 bg-gray-900 rounded-lg border border-gray-700">
              <p className="text-sm text-gray-300">
                Verbrauch seit letzter Ablesung: 
                <span className="font-semibold ml-1 text-emerald-400">
                  {result.plausibility.consumption.toFixed(2)} {result.reading?.unit}
                </span>
              </p>
            </div>
          )}

          {!result.plausibility?.is_plausible && (
            <div className="flex items-start gap-3 p-4 bg-red-900/30 border border-red-700 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-300">Plausibilitätsprüfung</p>
                <p className="text-sm text-red-400">{result.plausibility?.note}</p>
              </div>
            </div>
          )}

          {result.quality?.suggestions?.length > 0 && result.reading?.confidence < 0.8 && (
            <div className="p-4 bg-blue-900/30 border border-blue-700 rounded-lg">
              <p className="font-medium text-blue-300 mb-2">Tipp für bessere Erkennung:</p>
              <ul className="text-sm text-blue-400 space-y-1">
                {result.quality.suggestions.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          {result.cross_sell && (
            <div className="p-4 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-700 rounded-lg">
              <p className="text-sm text-gray-300 mb-3">{result.cross_sell.message}</p>
              <a 
                href={result.cross_sell.action?.url}
                className="inline-flex items-center gap-2 text-sm font-medium text-purple-400 hover:text-purple-300"
              >
                {result.cross_sell.action?.cta}
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => {
                setImage(null);
                setImagePreview(null);
                setResult(null);
              }}
              className="flex-1 px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800"
            >
              Neues Foto
            </button>
            <button
              onClick={confirmReading}
              className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
            >
              Wert bestätigen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}