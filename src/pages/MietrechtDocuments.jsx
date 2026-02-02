import React from 'react';
import AuthGuard from '@/components/AuthGuard';
import DocumentAnalyzer from '@/components/mietrecht/DocumentAnalyzer';
import { FileText } from 'lucide-react';

export default function MietrechtDocuments() {
  return (
    <AuthGuard>
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Dokumenten-Analyse</h1>
          </div>
          <p className="text-gray-600">
            Laden Sie Mietverträge, Abrechnungen und andere Dokumente hoch. 
            Unsere KI analysiert sie und extrahiert wichtige Informationen.
          </p>
        </div>

        <DocumentAnalyzer />

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">📋 Unterstützte Formate</h3>
          <p className="text-sm text-blue-800">
            PDF, Word (.doc, .docx), Bilder (JPG, PNG). 
            Die KI erkennt automatisch den Dokumenttyp und extrahiert relevante Daten.
          </p>
        </div>
      </div>
    </AuthGuard>
  );
}