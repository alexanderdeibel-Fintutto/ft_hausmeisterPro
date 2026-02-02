import React from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import DocumentSearch from '../components/documents/DocumentSearch';
import { FileText } from 'lucide-react';

export default function Documents() {
    return (
        <AuthGuard>
            <FeatureGate requiredTier="starter" featureName="Dokumentenverwaltung">
                <div className="min-h-screen bg-gray-50 p-6">
                    <div className="max-w-6xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <FileText className="w-8 h-8 text-blue-600" />
                            Dokumentenverwaltung
                        </h1>
                        <p className="text-gray-600">
                            Durchsuchen und verwalten Sie alle Dokumente
                        </p>
                    </div>

                    <DocumentSearch />
                    </div>
                </div>
            </FeatureGate>
        </AuthGuard>
    );
}