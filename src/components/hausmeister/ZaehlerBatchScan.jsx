import React, { useState } from 'react';
import { Camera, CheckCircle, XCircle, Clock } from 'lucide-react';
import ZaehlerOCR from './ZaehlerOCR';

/**
 * Komponente für Batch-Scanning mehrerer Zähler nacheinander
 * Ideal für Hausmeister die eine "Ableserunde" machen
 */
export default function ZaehlerBatchScan({ 
  meters = [],
  buildingId,
  onComplete 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);

  const currentMeter = meters[currentIndex];
  const progress = Object.keys(results).length;
  const total = meters.length;

  const handleSuccess = (result) => {
    setResults(prev => ({
      ...prev,
      [currentMeter.id]: {
        status: 'success',
        ...result
      }
    }));

    // Nächster Zähler
    if (currentIndex < meters.length - 1) {
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 1500);
    } else {
      // Fertig
      setIsCompleted(true);
      if (onComplete) {
        onComplete(results);
      }
    }
  };

  const handleSkip = () => {
    setResults(prev => ({
      ...prev,
      [currentMeter.id]: {
        status: 'skipped'
      }
    }));

    if (currentIndex < meters.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsCompleted(true);
      if (onComplete) onComplete(results);
    }
  };

  if (isCompleted) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-100 mb-2">
            Ableserunde abgeschlossen
          </h3>
          <p className="text-gray-400 mb-6">
            {progress} von {total} Zählern erfasst
          </p>
          
          <div className="space-y-2 mb-6">
            {meters.map(meter => {
              const result = results[meter.id];
              return (
                <div key={meter.id} className="flex items-center justify-between p-3 bg-gray-900 rounded-lg">
                  <span className="text-gray-300">{meter.location}</span>
                  {result?.status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  ) : result?.status === 'skipped' ? (
                    <XCircle className="w-5 h-5 text-gray-500" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              setCurrentIndex(0);
              setResults({});
              setIsCompleted(false);
            }}
            className="px-6 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
          >
            Neue Runde starten
          </button>
        </div>
      </div>
    );
  }

  if (!currentMeter) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 text-center">
        <p className="text-gray-400">Keine Zähler zum Ablesen</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Fortschritt</span>
          <span className="text-sm font-medium text-emerald-400">
            {progress} / {total}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(progress / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Current Meter Info */}
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex items-center gap-3">
          <Camera className="w-8 h-8 text-emerald-400" />
          <div>
            <h4 className="font-semibold text-gray-100">{currentMeter.location}</h4>
            <p className="text-sm text-gray-400">
              {currentMeter.meter_type} • {currentMeter.meter_number || 'Unbekannt'}
            </p>
          </div>
        </div>
      </div>

      {/* OCR Component */}
      <ZaehlerOCR
        buildingId={buildingId}
        unitId={currentMeter.unit_id}
        meterId={currentMeter.id}
        meterType={currentMeter.meter_type}
        previousValue={currentMeter.last_reading}
        previousDate={currentMeter.last_reading_date}
        onSuccess={handleSuccess}
      />

      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="w-full px-4 py-2 text-gray-400 hover:text-gray-300 text-sm"
      >
        Zähler überspringen
      </button>
    </div>
  );
}