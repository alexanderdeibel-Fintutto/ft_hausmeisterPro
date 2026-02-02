import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ReceiptUploader({ onSuccess }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'material',
    unit_number: '',
    notes: ''
  });

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Datei zu groß (max. 10 MB)');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      toast.error('Bitte wählen Sie eine Datei aus');
      return;
    }

    if (!formData.description || !formData.amount || !formData.date) {
      toast.error('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    setIsUploading(true);
    try {
      // Datei hochladen
      const uploadResponse = await base44.integrations.Core.UploadFile({
        file: selectedFile
      });

      // Beleg erstellen
      await base44.entities.ExpenseReceipt.create({
        description: formData.description,
        amount: parseFloat(formData.amount),
        date: formData.date,
        file_url: uploadResponse.file_url,
        file_name: selectedFile.name,
        category: formData.category,
        unit_number: formData.unit_number || undefined,
        notes: formData.notes || undefined
      });

      toast.success('Beleg erfolgreich hochgeladen');
      
      // Formular zurücksetzen
      setSelectedFile(null);
      setFormData({
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: 'material',
        unit_number: '',
        notes: ''
      });
      fileInputRef.current?.form?.reset();
      
      onSuccess?.();
    } catch (error) {
      toast.error('Fehler beim Hochladen: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Beleg hochladen</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Datei Upload */}
        <div>
          <label className="block text-sm font-medium mb-2">Beleg/Scan *</label>
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept="image/*,.pdf"
              className="hidden"
            />
            
            {selectedFile ? (
              <div className="flex items-center justify-center gap-2 text-blue-600">
                <FileText className="w-5 h-5" />
                <span className="font-medium">{selectedFile.name}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                  className="ml-2"
                >
                  <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-600">
                <Upload className="w-8 h-8" />
                <p className="font-medium">Datei hierher ziehen oder klicken</p>
                <p className="text-xs">PDF, JPG, PNG (max. 10 MB)</p>
              </div>
            )}
          </div>
        </div>

        {/* Beschreibung */}
        <div>
          <label className="block text-sm font-medium mb-2">Beschreibung *</label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="z.B. Materialkosten für Dachdeckung"
          />
        </div>

        {/* Betrag und Datum */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Betrag (EUR) *</label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0,00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Datum *</label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        {/* Kategorie */}
        <div>
          <label className="block text-sm font-medium mb-2">Kostenart</label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="material">Material</SelectItem>
              <SelectItem value="labor">Arbeit</SelectItem>
              <SelectItem value="equipment">Geräte</SelectItem>
              <SelectItem value="other">Sonstige</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Wohneinheit */}
        <div>
          <label className="block text-sm font-medium mb-2">WE / Fläche</label>
          <Input
            value={formData.unit_number}
            onChange={(e) => setFormData({ ...formData, unit_number: e.target.value })}
            placeholder="z.B. WE 12 oder Fläche A"
          />
        </div>

        {/* Notizen */}
        <div>
          <label className="block text-sm font-medium mb-2">Notizen</label>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Zusätzliche Informationen..."
            className="h-20"
          />
        </div>

        {/* Button */}
        <Button 
          type="submit" 
          disabled={isUploading}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Wird hochgeladen...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Beleg hochladen
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}