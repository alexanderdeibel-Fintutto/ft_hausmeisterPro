import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit2, Trash2, Star, Eye, Copy } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function InvoiceTemplates() {
  const queryClient = useQueryClient();

  const { data: templates = [] } = useQuery({
    queryKey: ['invoiceTemplates'],
    queryFn: () => base44.entities.InvoiceTemplate.list('-created_date')
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (templateId) => {
      // Alle auf nicht-default setzen
      await Promise.all(
        templates.map(t => base44.entities.InvoiceTemplate.update(t.id, { is_default: false }))
      );
      // Ausgewählte auf default setzen
      await base44.entities.InvoiceTemplate.update(templateId, { is_default: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoiceTemplates'] });
      toast.success('Standard-Vorlage gesetzt');
    }
  });

  const duplicateMutation = useMutation({
    mutationFn: async (template) => {
      const { id, created_date, updated_date, created_by, is_default, ...templateData } = template;
      return base44.entities.InvoiceTemplate.create({
        ...templateData,
        name: `${template.name} (Kopie)`,
        is_default: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoiceTemplates'] });
      toast.success('Vorlage dupliziert');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.InvoiceTemplate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoiceTemplates'] });
      toast.success('Vorlage gelöscht');
    }
  });

  const createDefaultTemplates = async () => {
    const defaultTemplates = [
      {
        name: 'Standard (Blau)',
        company_name: 'Ihre Firma',
        company_address: 'Musterstraße 123\n12345 Musterstadt',
        company_email: 'info@ihre-firma.de',
        company_phone: '+49 123 456789',
        company_tax_id: 'DE123456789',
        bank_name: 'Musterbank',
        bank_iban: 'DE89 3704 0044 0532 0130 00',
        bank_bic: 'COBADEFFXXX',
        payment_terms: 'Zahlbar innerhalb von 14 Tagen ohne Abzug.',
        color_primary: '#3b82f6',
        color_secondary: '#64748b',
        is_default: true
      },
      {
        name: 'Minimalistisch',
        company_name: 'Ihre Firma',
        company_address: 'Musterstraße 123\n12345 Musterstadt',
        company_email: 'info@ihre-firma.de',
        payment_terms: 'Zahlung bei Erhalt.',
        color_primary: '#000000',
        color_secondary: '#6b7280',
        header_text: '',
        footer_text: 'Vielen Dank für Ihr Vertrauen.'
      },
      {
        name: 'Modern (Grün)',
        company_name: 'Ihre Firma',
        company_address: 'Musterstraße 123\n12345 Musterstadt',
        company_email: 'info@ihre-firma.de',
        company_phone: '+49 123 456789',
        payment_terms: 'Bitte überweisen Sie den Betrag innerhalb von 14 Tagen.',
        color_primary: '#10b981',
        color_secondary: '#059669',
        header_text: 'Rechnung'
      }
    ];

    for (const template of defaultTemplates) {
      await base44.entities.InvoiceTemplate.create(template);
    }
    
    queryClient.invalidateQueries({ queryKey: ['invoiceTemplates'] });
    toast.success('Standard-Vorlagen erstellt');
  };

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Rechnungsvorlagen">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Rechnungsvorlagen</h1>
            <div className="flex gap-2">
              {templates.length === 0 && (
                <Button onClick={createDefaultTemplates} variant="outline">
                  Standard-Vorlagen erstellen
                </Button>
              )}
              <Link to={createPageUrl('InvoiceTemplateEditor')}>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-5 h-5 mr-2" />
                  Neue Vorlage
                </Button>
              </Link>
            </div>
          </div>

          {templates.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Noch keine Vorlagen</h3>
                <p className="text-gray-600 mb-4">
                  Erstellen Sie Ihre erste Rechnungsvorlage oder nutzen Sie unsere Standard-Vorlagen.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={createDefaultTemplates} variant="outline">
                    Standard-Vorlagen erstellen
                  </Button>
                  <Link to={createPageUrl('InvoiceTemplateEditor')}>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Eigene Vorlage erstellen
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map(template => (
                <Card key={template.id} className="hover:shadow-lg transition">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          {template.name}
                          {template.is_default && (
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          )}
                        </h3>
                        <p className="text-sm text-gray-600">{template.company_name}</p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded" 
                          style={{ backgroundColor: template.color_primary }}
                        />
                        <div 
                          className="w-8 h-8 rounded" 
                          style={{ backgroundColor: template.color_secondary }}
                        />
                      </div>
                      {template.bank_iban && (
                        <p className="text-xs text-gray-600">IBAN: {template.bank_iban}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link to={createPageUrl('InvoiceTemplatePreview') + `?id=${template.id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link to={createPageUrl('InvoiceTemplateEditor') + `?id=${template.id}`}>
                        <Button size="sm" variant="outline">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => duplicateMutation.mutate(template)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      {!template.is_default && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDefaultMutation.mutate(template.id)}
                        >
                          <Star className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (confirm('Vorlage wirklich löschen?')) {
                            deleteMutation.mutate(template.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}