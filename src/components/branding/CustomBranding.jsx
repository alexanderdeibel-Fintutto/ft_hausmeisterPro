import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Palette, Upload, Save } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function CustomBranding() {
  const [branding, setBranding] = useState(() => {
    const saved = localStorage.getItem('customBranding');
    return saved ? JSON.parse(saved) : {
      primaryColor: '#4f46e5',
      logoUrl: '',
      companyName: 'HausmeisterPro'
    };
  });

  useEffect(() => {
    applyBranding();
  }, [branding]);

  const applyBranding = () => {
    document.documentElement.style.setProperty('--primary-color', branding.primaryColor);
    localStorage.setItem('customBranding', JSON.stringify(branding));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setBranding({ ...branding, logoUrl: result.file_url });
      toast.success('✅ Logo hochgeladen');
    } catch (error) {
      toast.error('Logo-Upload fehlgeschlagen');
    }
  };

  const saveToOrg = async () => {
    try {
      // Save to organization settings
      const orgs = await base44.entities.Organization.list();
      if (orgs[0]) {
        await base44.entities.Organization.update(orgs[0].id, {
          logo_url: branding.logoUrl
        });
      }
      toast.success('✅ Branding gespeichert');
    } catch (error) {
      toast.error('Speichern fehlgeschlagen');
    }
  };

  const presetColors = [
    { name: 'Indigo', value: '#4f46e5' },
    { name: 'Blau', value: '#2563eb' },
    { name: 'Grün', value: '#10b981' },
    { name: 'Orange', value: '#f59e0b' },
    { name: 'Rot', value: '#ef4444' },
    { name: 'Lila', value: '#8b5cf6' }
  ];

  return (
    <Card>
      <div className="p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Palette className="w-6 h-6 text-indigo-600" />
          🎨 Custom Branding
        </h3>

        {/* Logo */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Firmen-Logo</label>
          <div className="flex items-center gap-4">
            {branding.logoUrl && (
              <img src={branding.logoUrl} alt="Logo" className="w-16 h-16 object-contain rounded" />
            )}
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <Button variant="outline" asChild>
                <span>
                  <Upload className="w-4 h-4 mr-2" />
                  Logo hochladen
                </span>
              </Button>
            </label>
          </div>
        </div>

        {/* Company Name */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Firmenname</label>
          <Input
            value={branding.companyName}
            onChange={(e) => setBranding({ ...branding, companyName: e.target.value })}
            placeholder="Meine Hausverwaltung"
          />
        </div>

        {/* Primary Color */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Hauptfarbe</label>
          <div className="grid grid-cols-3 gap-3 mb-3">
            {presetColors.map(color => (
              <button
                key={color.value}
                onClick={() => setBranding({ ...branding, primaryColor: color.value })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  branding.primaryColor === color.value ? 'border-gray-900 ring-2 ring-gray-900' : 'border-gray-200'
                }`}
                style={{ backgroundColor: color.value }}
              >
                <span className="text-white font-medium text-sm">{color.name}</span>
              </button>
            ))}
          </div>
          <Input
            type="color"
            value={branding.primaryColor}
            onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
            className="w-full h-12"
          />
        </div>

        {/* Preview */}
        <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: branding.primaryColor }}>
          <p className="text-white font-bold text-center">
            {branding.companyName}
          </p>
          <p className="text-white text-center text-sm opacity-90 mt-1">
            So sieht deine App aus
          </p>
        </div>

        <Button onClick={saveToOrg} className="w-full bg-indigo-600">
          <Save className="w-4 h-4 mr-2" />
          Branding speichern
        </Button>
      </div>
    </Card>
  );
}