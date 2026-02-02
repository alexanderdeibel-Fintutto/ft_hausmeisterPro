import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Palette, Upload, Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

export default function BrandingCustomizer() {
  const [branding, setBranding] = useState({
    logo: '🏢',
    brandName: 'Document Pro',
    primaryColor: '#3b82f6',
    secondaryColor: '#10b981',
    fontFamily: 'Inter',
    accentColor: '#f59e0b'
  });

  const [preview, setPreview] = useState(false);

  const handleColorChange = (field, value) => {
    setBranding({ ...branding, [field]: value });
  };

  const handleSave = async () => {
    toast.success('Branding gespeichert');
  };

  const handleReset = () => {
    setBranding({
      logo: '🏢',
      brandName: 'Document Pro',
      primaryColor: '#3b82f6',
      secondaryColor: '#10b981',
      fontFamily: 'Inter',
      accentColor: '#f59e0b'
    });
    toast.success('Zurückgesetzt');
  };

  const fonts = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Open Sans'];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Branding Customizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Logo & Name */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-gray-900">Logo & Name</p>
          <div className="flex gap-2 items-end">
            <input
              type="text"
              value={branding.logo}
              onChange={(e) => setBranding({ ...branding, logo: e.target.value })}
              className="text-3xl p-1 border border-gray-300 rounded w-16"
            />
            <input
              type="text"
              value={branding.brandName}
              onChange={(e) => setBranding({ ...branding, brandName: e.target.value })}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
            />
          </div>
        </div>

        {/* Colors */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-gray-900">Farben</p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs text-gray-600 block mb-1">Primär</label>
              <div className="flex gap-1 items-center">
                <input
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="w-10 h-8 rounded cursor-pointer border"
                />
                <span className="text-xs text-gray-600">{branding.primaryColor}</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">Sekundär</label>
              <div className="flex gap-1 items-center">
                <input
                  type="color"
                  value={branding.secondaryColor}
                  onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                  className="w-10 h-8 rounded cursor-pointer border"
                />
                <span className="text-xs text-gray-600">{branding.secondaryColor}</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">Akzent</label>
              <div className="flex gap-1 items-center">
                <input
                  type="color"
                  value={branding.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="w-10 h-8 rounded cursor-pointer border"
                />
                <span className="text-xs text-gray-600">{branding.accentColor}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Font */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-gray-900">Schriftart</p>
          <select
            value={branding.fontFamily}
            onChange={(e) => setBranding({ ...branding, fontFamily: e.target.value })}
            className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
          >
            {fonts.map(font => (
              <option key={font} value={font}>{font}</option>
            ))}
          </select>
        </div>

        {/* Preview */}
        <div className="p-3 bg-gray-50 rounded text-xs">
          <p className="font-bold text-gray-900 mb-2">Vorschau</p>
          <div
            className="p-3 rounded text-white text-center"
            style={{
              backgroundColor: branding.primaryColor,
              fontFamily: branding.fontFamily
            }}
          >
            {branding.logo} {branding.brandName}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button onClick={handleSave} className="flex-1 gap-1 text-xs">
            <Download className="w-3 h-3" />
            Speichern
          </Button>
          <Button onClick={handleReset} variant="outline" className="flex-1 gap-1 text-xs">
            <RotateCcw className="w-3 h-3" />
            Zurücksetzen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}