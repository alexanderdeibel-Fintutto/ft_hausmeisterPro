import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Code, Copy } from 'lucide-react';

export default function CodeSamples() {
  const samples = {
    javascript: `const response = await fetch('/api/v1/documents', {
  headers: { 'Authorization': 'Bearer YOUR_KEY' }
});`,
    python: `response = requests.get('/api/v1/documents',
  headers={'Authorization': 'Bearer YOUR_KEY'})`,
    curl: `curl -X GET '/api/v1/documents' \\
  -H 'Authorization: Bearer YOUR_KEY'`
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Code className="w-4 h-4" />
          Code Samples
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="javascript">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="javascript" className="text-xs">JS</TabsTrigger>
            <TabsTrigger value="python" className="text-xs">Python</TabsTrigger>
            <TabsTrigger value="curl" className="text-xs">cURL</TabsTrigger>
          </TabsList>
          {Object.entries(samples).map(([lang, code]) => (
            <TabsContent key={lang} value={lang} className="mt-2">
              <div className="relative">
                <pre className="bg-gray-900 text-gray-100 p-3 rounded text-xs overflow-x-auto">
                  {code}
                </pre>
                <Button variant="ghost" size="sm" className="absolute top-2 right-2 h-6 px-2">
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}