import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, CheckCircle, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function BankTransferInfo({ invoice, template }) {
    const [receiptFile, setReceiptFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const queryClient = useQueryClient();

    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} kopiert`);
    };

    const uploadReceiptMutation = useMutation({
        mutationFn: async (file) => {
            setUploading(true);
            
            // Datei hochladen
            const uploadResponse = await base44.integrations.Core.UploadFile({ file });
            const receiptUrl = uploadResponse.file_url;

            // Payment-Eintrag mit Nachweis erstellen
            await base44.entities.Payment.create({
                org_id: invoice.org_id,
                invoice_id: invoice.id,
                client_id: invoice.client_id,
                amount: invoice.total_amount,
                currency: 'eur',
                payment_method: 'bank_transfer',
                status: 'pending',
                receipt_url: receiptUrl,
                notes: 'Zahlungsnachweis vom Kunden hochgeladen',
                metadata: {
                    uploaded_at: new Date().toISOString()
                }
            });

            return receiptUrl;
        },
        onSuccess: () => {
            toast.success('Zahlungsnachweis hochgeladen! Ihre Zahlung wird geprüft.');
            setReceiptFile(null);
            queryClient.invalidateQueries({ queryKey: ['publicInvoice'] });
        },
        onError: (error) => {
            toast.error('Upload fehlgeschlagen: ' + error.message);
        },
        onSettled: () => {
            setUploading(false);
        }
    });

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Datei zu groß (max. 5 MB)');
                return;
            }
            setReceiptFile(file);
        }
    };

    const handleSubmitReceipt = () => {
        if (receiptFile) {
            uploadReceiptMutation.mutate(receiptFile);
        }
    };

    return (
        <div className="space-y-6">
            {/* Bankdaten */}
            <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Bankverbindung</h3>
                
                {template?.bank_name && (
                    <div className="mb-4">
                        <Label className="text-sm text-gray-600">Bank</Label>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="font-medium text-gray-900">{template.bank_name}</p>
                        </div>
                    </div>
                )}

                {template?.bank_iban && (
                    <div className="mb-4">
                        <Label className="text-sm text-gray-600">IBAN</Label>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="font-mono font-medium text-gray-900">{template.bank_iban}</p>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyToClipboard(template.bank_iban, 'IBAN')}
                            >
                                <Copy className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                )}

                {template?.bank_bic && (
                    <div className="mb-4">
                        <Label className="text-sm text-gray-600">BIC</Label>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="font-mono font-medium text-gray-900">{template.bank_bic}</p>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyToClipboard(template.bank_bic, 'BIC')}
                            >
                                <Copy className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                )}

                <div className="mb-4">
                    <Label className="text-sm text-gray-600">Betrag</Label>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-2xl font-bold text-gray-900">
                            {invoice.total_amount.toFixed(2)} €
                        </p>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(invoice.total_amount.toFixed(2), 'Betrag')}
                        >
                            <Copy className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                <div>
                    <Label className="text-sm text-gray-600">Verwendungszweck</Label>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="font-medium text-gray-900">
                            Rechnung {invoice.invoice_number}
                        </p>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(`Rechnung ${invoice.invoice_number}`, 'Verwendungszweck')}
                        >
                            <Copy className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Hinweis */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                    <strong>Wichtig:</strong> Bitte geben Sie bei der Überweisung unbedingt die Rechnungsnummer 
                    als Verwendungszweck an, damit wir Ihre Zahlung zuordnen können.
                </p>
            </div>

            {/* Zahlungsnachweis hochladen */}
            <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Zahlungsnachweis hochladen (optional)
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                    Sie können einen Screenshot oder PDF Ihrer Überweisung hochladen, um die Bearbeitung zu beschleunigen.
                </p>

                <div className="space-y-4">
                    <div>
                        <Input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileUpload}
                            disabled={uploading}
                        />
                    </div>

                    {receiptFile && (
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <Upload className="w-5 h-5 text-gray-600" />
                                <div>
                                    <p className="font-medium text-sm">{receiptFile.name}</p>
                                    <p className="text-xs text-gray-600">
                                        {(receiptFile.size / 1024).toFixed(2)} KB
                                    </p>
                                </div>
                            </div>
                            <Button
                                onClick={handleSubmitReceipt}
                                disabled={uploading}
                                size="sm"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Hochladen...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Hochladen
                                    </>
                                )}
                            </Button>
                        </div>
                    )}
                </div>
            </Card>

            {/* Bestätigung */}
            <div className="text-center text-sm text-gray-600">
                <p>
                    Nach Eingang Ihrer Überweisung wird die Rechnung automatisch als bezahlt markiert.
                    Dies kann 1-3 Werktage dauern.
                </p>
            </div>
        </div>
    );
}