import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import FileUploader from '../components/documents/FileUploader';

export default function InvoiceTemplateEditor() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const templateId = urlParams.get('id');

  const [formData, setFormData] = useState({
    name: '',
    company_name: '',
    company_address: '',
    company_email: '',
    company_phone: '',
    company_tax_id: '',
    bank_name: '',
    bank_iban: '',
    bank_bic: '',
    logo_url: '',
    header_text: '',
    footer_text: '',
    payment_terms: 'Zahlbar innerhalb von 14 Tagen ohne Abzug.',
    color_primary: '#3b82f6',
    color_secondary: '#64748b',
    font_family: 'Arial'
  });

  const { data: template } = useQuery({
    queryKey: ['invoiceTemplate', templateId],
    queryFn: () => base44.entities.InvoiceTemplate.get(templateId),
    enabled: !!templateId
  });

  useEffect(() => {
    if (template) {
      setFormData({ ...template });
    }
  }, [template]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (templateId) {
        return base44.entities.InvoiceTemplate.update(templateId, data);
      }
      return base44.entities.InvoiceTemplate.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoiceTemplates'] });
      toast.success('Vorlage gespeichert');
      navigate(createPageUrl('InvoiceTemplates'));
    }
  });

  const handleSave = () => {
    if (!formData.name || !formData.company_name) {
      toast.error('Name und Firmenname sind erforderlich');
      return;
    }
    saveMutation.mutate(formData);
  };

  const handleLogoUpload = (fileUrl) => {
    setFormData({ ...formData, logo_url: fileUrl });
    toast.success('Logo hochgeladen');
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button onClick={() => navigate(createPageUrl('InvoiceTemplates'))} variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h1 className="text-3xl font-bold text-gray-900">
                {templateId ? 'Vorlage bearbeiten' : 'Neue Vorlage'}
              </h1>
            </div>
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              <Save className="w-5 h-5 mr-2" />
              Speichern
            </Button>
          </div>

          <Tabs defaultValue="company" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="company">Firmeninfo</TabsTrigger>
              <TabsTrigger value="bank">Bankdaten</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="texts">Texte</TabsTrigger>
            </TabsList>

            <TabsContent value="company">
              <Card>
                <CardHeader>
                  <CardTitle>Firmendaten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Vorlagenname *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="z.B. Standard Blau"
                    />
                  </div>
                  <div>
                    <Label>Firmenname *</Label>
                    <Input
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      placeholder="Ihre Firma GmbH"
                    />
                  </div>
                  <div>
                    <Label>Adresse</Label>
                    <Textarea
                      value={formData.company_address}
                      onChange={(e) => setFormData({ ...formData, company_address: e.target.value })}
                      placeholder="Musterstraße 123&#10;12345 Musterstadt"
                      className="min-h-24"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>E-Mail</Label>
                      <Input
                        type="email"
                        value={formData.company_email}
                        onChange={(e) => setFormData({ ...formData, company_email: e.target.value })}
                        placeholder="info@firma.de"
                      />
                    </div>
                    <div>
                      <Label>Telefon</Label>
                      <Input
                        value={formData.company_phone}
                        onChange={(e) => setFormData({ ...formData, company_phone: e.target.value })}
                        placeholder="+49 123 456789"
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Steuernummer / USt-ID</Label>
                    <Input
                      value={formData.company_tax_id}
                      onChange={(e) => setFormData({ ...formData, company_tax_id: e.target.value })}
                      placeholder="DE123456789"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bank">
              <Card>
                <CardHeader>
                  <CardTitle>Bankverbindung</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Bankname</Label>
                    <Input
                      value={formData.bank_name}
                      onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                      placeholder="Musterbank"
                    />
                  </div>
                  <div>
                    <Label>IBAN</Label>
                    <Input
                      value={formData.bank_iban}
                      onChange={(e) => setFormData({ ...formData, bank_iban: e.target.value })}
                      placeholder="DE89 3704 0044 0532 0130 00"
                    />
                  </div>
                  <div>
                    <Label>BIC</Label>
                    <Input
                      value={formData.bank_bic}
                      onChange={(e) => setFormData({ ...formData, bank_bic: e.target.value })}
                      placeholder="COBADEFFXXX"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="design">
              <Card>
                <CardHeader>
                  <CardTitle>Design-Einstellungen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Logo</Label>
                    {formData.logo_url && (
                      <div className="mb-2">
                        <img src={formData.logo_url} alt="Logo" className="h-16 object-contain" />
                      </div>
                    )}
                    <Input
                      value={formData.logo_url}
                      onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                      placeholder="Logo-URL"
                    />
                    <p className="text-xs text-gray-500 mt-1">Oder laden Sie ein Bild hoch:</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Primärfarbe</Label>
                      <div className="flex gap-2">
                        <Input
                          type="color"
                          value={formData.color_primary}
                          onChange={(e) => setFormData({ ...formData, color_primary: e.target.value })}
                          className="w-16 h-10"
                        />
                        <Input
                          value={formData.color_primary}
                          onChange={(e) => setFormData({ ...formData, color_primary: e.target.value })}
                          placeholder="#3b82f6"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Sekundärfarbe</Label>
                      <div className="flex gap-2">
                        <Input
                          type="color"
                          value={formData.color_secondary}
                          onChange={(e) => setFormData({ ...formData, color_secondary: e.target.value })}
                          className="w-16 h-10"
                        />
                        <Input
                          value={formData.color_secondary}
                          onChange={(e) => setFormData({ ...formData, color_secondary: e.target.value })}
                          placeholder="#64748b"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label>Schriftart</Label>
                    <select
                      value={formData.font_family}
                      onChange={(e) => setFormData({ ...formData, font_family: e.target.value })}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="Arial">Arial</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Courier">Courier</option>
                      <option value="Verdana">Verdana</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="texts">
              <Card>
                <CardHeader>
                  <CardTitle>Texte & Bedingungen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Kopfzeile (optional)</Label>
                    <Textarea
                      value={formData.header_text}
                      onChange={(e) => setFormData({ ...formData, header_text: e.target.value })}
                      placeholder="Text der oben auf der Rechnung erscheint"
                      className="min-h-20"
                    />
                  </div>
                  <div>
                    <Label>Zahlungsbedingungen</Label>
                    <Textarea
                      value={formData.payment_terms}
                      onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                      placeholder="Zahlbar innerhalb von 14 Tagen ohne Abzug."
                      className="min-h-20"
                    />
                  </div>
                  <div>
                    <Label>Fußzeile (optional)</Label>
                    <Textarea
                      value={formData.footer_text}
                      onChange={(e) => setFormData({ ...formData, footer_text: e.target.value })}
                      placeholder="Text der unten auf der Rechnung erscheint"
                      className="min-h-20"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AuthGuard>
  );
}