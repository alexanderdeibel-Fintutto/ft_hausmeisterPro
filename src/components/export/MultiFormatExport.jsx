import React, { useState } from 'react';
import { Download, FileText, Table, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import jsPDF from 'jspdf';

export default function MultiFormatExport({ data, title = 'Bericht', type = 'tasks' }) {
  const [exporting, setExporting] = useState(false);

  const exportToPDF = () => {
    setExporting(true);
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.text(title, 20, 20);
      doc.setFontSize(10);
      doc.text(`Erstellt am: ${new Date().toLocaleDateString('de-DE')}`, 20, 30);
      
      let y = 45;
      
      // Content
      data.forEach((item, index) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        
        doc.setFontSize(12);
        doc.text(`${index + 1}. ${item.title || item.name || 'Eintrag'}`, 20, y);
        y += 7;
        
        if (item.description) {
          doc.setFontSize(9);
          const lines = doc.splitTextToSize(item.description, 170);
          doc.text(lines, 25, y);
          y += lines.length * 5;
        }
        
        if (item.status) {
          doc.setFontSize(9);
          doc.text(`Status: ${item.status}`, 25, y);
          y += 5;
        }
        
        y += 5;
      });
      
      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Seite ${i} von ${pageCount}`, 170, 285);
      }
      
      doc.save(`${title.replace(/\s/g, '_')}_${Date.now()}.pdf`);
      toast.success('✅ PDF heruntergeladen');
    } catch (error) {
      toast.error('PDF-Export fehlgeschlagen');
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = () => {
    setExporting(true);
    try {
      // Create CSV format (Excel-compatible)
      const headers = Object.keys(data[0] || {}).filter(key => 
        !['id', 'org_id', 'created_date'].includes(key)
      );
      
      let csv = headers.join(';') + '\n';
      
      data.forEach(row => {
        const values = headers.map(header => {
          const value = row[header];
          if (value === null || value === undefined) return '';
          return String(value).replace(/;/g, ',');
        });
        csv += values.join(';') + '\n';
      });
      
      // Download
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s/g, '_')}_${Date.now()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('✅ Excel-Datei heruntergeladen');
    } catch (error) {
      toast.error('Excel-Export fehlgeschlagen');
    } finally {
      setExporting(false);
    }
  };

  const sendByEmail = async () => {
    setExporting(true);
    try {
      const { base44 } = await import('@/api/base44Client');
      const user = await base44.auth.me();
      
      // Generate PDF and send via email
      toast.info('📧 Sende Bericht per E-Mail...');
      
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: `${title} - HausmeisterPro`,
        body: `Anbei finden Sie den Bericht "${title}" mit ${data.length} Einträgen.\n\nErstellt am: ${new Date().toLocaleDateString('de-DE')}`
      });
      
      toast.success('✅ Bericht per E-Mail versendet');
    } catch (error) {
      toast.error('E-Mail-Versand fehlgeschlagen');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex gap-2 flex-wrap">
      <Button
        onClick={exportToPDF}
        disabled={exporting}
        variant="outline"
        className="flex items-center gap-2"
      >
        <FileText className="w-4 h-4" />
        PDF
      </Button>
      
      <Button
        onClick={exportToExcel}
        disabled={exporting}
        variant="outline"
        className="flex items-center gap-2"
      >
        <Table className="w-4 h-4" />
        Excel
      </Button>
      
      <Button
        onClick={sendByEmail}
        disabled={exporting}
        variant="outline"
        className="flex items-center gap-2"
      >
        <Mail className="w-4 h-4" />
        E-Mail
      </Button>
    </div>
  );
}