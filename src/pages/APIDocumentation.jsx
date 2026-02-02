import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Code } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

const API_ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/cases',
    description: 'Alle Fälle abrufen',
    example: `curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.mietrecht-ai.de/api/cases`
  },
  {
    method: 'POST',
    path: '/api/cases',
    description: 'Neuen Fall erstellen',
    example: `curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"Mein Fall","type":"kaution"}' \
  https://api.mietrecht-ai.de/api/cases`
  },
  {
    method: 'GET',
    path: '/api/cases/:id',
    description: 'Spezifischen Fall abrufen',
    example: `curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.mietrecht-ai.de/api/cases/123`
  },
  {
    method: 'PUT',
    path: '/api/cases/:id',
    description: 'Fall aktualisieren',
    example: `curl -X PUT -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"status":"resolved"}' \
  https://api.mietrecht-ai.de/api/cases/123`
  },
  {
    method: 'DELETE',
    path: '/api/cases/:id',
    description: 'Fall löschen',
    example: `curl -X DELETE -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.mietrecht-ai.de/api/cases/123`
  },
  {
    method: 'POST',
    path: '/api/ai/analyze',
    description: 'Dokument mit KI analysieren',
    example: `curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"document_url":"https://..."}' \
  https://api.mietrecht-ai.de/api/ai/analyze`
  }
];

export default function APIDocumentation() {
  const [copiedCode, setCopiedCode] = useState(null);

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    toast.success('In Zwischenablage kopiert');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">API-Dokumentation</h1>
            <p className="text-gray-600">
              Integriere Mietrecht AI in deine Anwendungen über unsere REST API.
            </p>
          </div>

          {/* Authentication */}
          <Card className="mb-8 bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle>Authentifizierung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-700">
                Alle API-Anfragen erfordern einen Bearer Token im Authorization Header:
              </p>
              <div className="bg-white p-4 rounded border border-blue-200 font-mono text-sm">
                Authorization: Bearer YOUR_API_TOKEN
              </div>
              <p className="text-sm text-gray-600">
                Erhalte deinen Token in den Account-Einstellungen.
              </p>
            </CardContent>
          </Card>

          {/* Endpoints */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Verfügbare Endpoints</h2>

            {API_ENDPOINTS.map((endpoint, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded font-mono text-xs font-bold text-white ${
                      endpoint.method === 'GET' ? 'bg-blue-600' :
                      endpoint.method === 'POST' ? 'bg-green-600' :
                      endpoint.method === 'PUT' ? 'bg-yellow-600' :
                      'bg-red-600'
                    }`}>
                      {endpoint.method}
                    </span>
                    <code className="text-sm text-gray-700">{endpoint.path}</code>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-gray-700">{endpoint.description}</p>
                  
                  <div className="bg-gray-900 text-gray-100 p-4 rounded font-mono text-sm overflow-x-auto">
                    <pre>{endpoint.example}</pre>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(endpoint.example, i)}
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    {copiedCode === i ? 'Kopiert!' : 'Kopieren'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Rate Limiting */}
          <Card className="mt-8 bg-yellow-50 border-yellow-200">
            <CardHeader>
              <CardTitle>Rate Limiting</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-gray-700">
                <li>• <strong>Free Plan:</strong> 100 Requests/Tag</li>
                <li>• <strong>Pro Plan:</strong> 10.000 Requests/Tag</li>
                <li>• <strong>Enterprise:</strong> Unbegrenzt</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}