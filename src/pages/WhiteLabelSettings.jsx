import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, Globe, Settings, ToggleRight, Download } from 'lucide-react';
import { toast } from 'sonner';
import BrandingCustomizer from '../components/branding/BrandingCustomizer';
import ThemeBuilder from '../components/branding/ThemeBuilder';
import CustomDomainsManager from '../components/branding/CustomDomainsManager';
import FeatureToggler from '../components/branding/FeatureToggler';

export default function WhiteLabelSettings() {
  const [exportingConfig, setExportingConfig] = useState(false);

  const handleExportConfig = async () => {
    setExportingConfig(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('White-Label-Konfiguration exportiert');
    } finally {
      setExportingConfig(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Palette className="w-8 h-8 text-purple-600" />
            White-Label & Customization
          </h1>
          <p className="text-gray-600 mt-1">Branding, Themes, Domains & Features</p>
        </div>
        <Button onClick={handleExportConfig} disabled={exportingConfig} className="gap-2">
          <Download className="w-4 h-4" />
          {exportingConfig ? 'Wird exportiert...' : 'Konfiguration exportieren'}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="branding" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="branding" className="text-xs">Branding</TabsTrigger>
          <TabsTrigger value="themes" className="text-xs">Themes</TabsTrigger>
          <TabsTrigger value="domains" className="text-xs">Domains</TabsTrigger>
          <TabsTrigger value="features" className="text-xs">Features</TabsTrigger>
        </TabsList>

        {/* Branding Tab */}
        <TabsContent value="branding" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <BrandingCustomizer />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Branding Info</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gray-600 space-y-2">
              <p>✓ Logo auf allen Seiten</p>
              <p>✓ Farben in UI anwenden</p>
              <p>✓ Schriftart global ändern</p>
              <p>✓ Custom Email-Templates</p>
              <p>✓ Splash Screen anpassen</p>
              <p>✓ Favicon setzen</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Themes Tab */}
        <TabsContent value="themes" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <ThemeBuilder />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Theme Management</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gray-600 space-y-2">
              <p>✓ Unbegrenzte Themes</p>
              <p>✓ Farbverlauf-Unterstützung</p>
              <p>✓ Dark/Light Mode</p>
              <p>✓ Theme-Vorlagen</p>
              <p>✓ CSS Export</p>
              <p>✓ Preview vor Aktivierung</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Domains Tab */}
        <TabsContent value="domains" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <CustomDomainsManager />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Domain Features</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gray-600 space-y-2">
              <p>✓ Automatisches SSL</p>
              <p>✓ DNS Validator</p>
              <p>✓ CDN Integration</p>
              <p>✓ Email Branding</p>
              <p>✓ Custom Subdomains</p>
              <p>✓ Wildcard Support</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features" className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <FeatureToggler />
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Feature Control</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gray-600 space-y-2">
              <p>✓ Pro-Tier Features</p>
              <p>✓ Business-Tier Features</p>
              <p>✓ Enterprise-Tier Features</p>
              <p>✓ Custom Feature Flags</p>
              <p>✓ A/B Testing</p>
              <p>✓ Feature Analytics</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}