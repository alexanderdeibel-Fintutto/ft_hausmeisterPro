import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Upload, Loader2, AlertTriangle, CheckCircle, X } from "lucide-react";
import { useImageAnalysis } from './hooks';

export default function DamageAnalyzer({ onAnalysisComplete }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const fileInputRef = useRef(null);
  const { analyze, isAnalyzing, result, error, reset } = useImageAnalysis();

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageBase64) return;
    
    const response = await analyze(imageBase64, "damage");
    if (response.success && onAnalysisComplete) {
      onAnalysisComplete(response);
    }
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setImageBase64(null);
    reset();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Schaden-Analyse
        </CardTitle>
      </CardHeader>
      <CardContent>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          ref={fileInputRef}
          className="hidden"
        />

        {!previewUrl ? (
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-10 w-10 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Foto aufnehmen oder hochladen</p>
            <p className="text-sm text-gray-400 mt-1">JPG, PNG bis 10MB</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <img 
                src={previewUrl} 
                alt="Vorschau" 
                className="w-full rounded-lg max-h-64 object-cover"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8"
                onClick={handleReset}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {!result && (
              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Analysiere...
                  </>
                ) : (
                  "🤖 Mit KI analysieren"
                )}
              </Button>
            )}

            {result && result.success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-800">Analyse abgeschlossen</p>
                    <p className="text-sm text-gray-700 mt-2">{result.description}</p>
                    
                    {result.recommendations?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700">Empfehlungen:</p>
                        <ul className="text-sm text-gray-600 list-disc list-inside mt-1">
                          {result.recommendations.map((rec, i) => (
                            <li key={i}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}