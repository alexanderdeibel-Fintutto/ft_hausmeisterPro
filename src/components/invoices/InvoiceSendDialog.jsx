import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function InvoiceSendDialog({ invoice, client, open, onOpenChange, onSuccess }) {
  const [sending, setSending] = useState(false);
  const [emailData, setEmailData] = useState({
    to: client?.email || '',
    subject: `Rechnung ${invoice?.invoice_number}`,
    message: `Sehr geehrte Damen und Herren,\n\nim Anhang finden Sie die Rechnung ${invoice?.invoice_number} über ${invoice?.total_amount?.toFixed(2)} €.\n\nBitte überweisen Sie den Betrag bis zum Fälligkeitsdatum.\n\nMit freundlichen Grüßen`
  });

  const handleSend = async () => {
    if (!emailData.to || !emailData.subject) {
      toast.error('E-Mail-Adresse und Betreff sind erforderlich');
      return;
    }

    setSending(true);
    try {
      await base44.functions.invoke('sendInvoiceEmail', {
        invoiceId: invoice.id,
        to: emailData.to,
        subject: emailData.subject,
        message: emailData.message
      });

      // Status auf 'sent' setzen
      await base44.entities.Invoice.update(invoice.id, { status: 'sent' });

      toast.success('Rechnung wurde versendet');
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Send error:', error);
      toast.error('Fehler beim Versenden: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Rechnung per E-Mail versenden</DialogTitle>
          <DialogDescription>
            Die Rechnung wird mit Zahlungslink versendet.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-900">
            💳 Die E-Mail enthält einen Zahlungslink für Kreditkarte, SEPA-Lastschrift und Überweisung.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Empfänger *</Label>
            <Input
              type="email"
              value={emailData.to}
              onChange={(e) => setEmailData({ ...emailData, to: e.target.value })}
              placeholder="kunde@example.com"
            />
          </div>
          
          <div>
            <Label>Betreff *</Label>
            <Input
              value={emailData.subject}
              onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
              placeholder="Rechnung RE-2026-001"
            />
          </div>

          <div>
            <Label>Nachricht</Label>
            <Textarea
              value={emailData.message}
              onChange={(e) => setEmailData({ ...emailData, message: e.target.value })}
              className="min-h-32"
              placeholder="Ihre Nachricht an den Kunden..."
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>
            Abbrechen
          </Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Wird gesendet...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                Versenden
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}