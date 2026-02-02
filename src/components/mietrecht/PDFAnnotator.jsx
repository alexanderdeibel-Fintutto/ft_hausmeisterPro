import React, { useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Download, Loader, PencilLine } from 'lucide-react';
import { toast } from 'sonner';

export default function PDFAnnotator({ fileUrl }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [annotations, setAnnotations] = useState([]);
  const [mode, setMode] = useState('highlight'); // highlight or comment
  const [commentText, setCommentText] = useState('');
  const [showCommentInput, setShowCommentInput] = useState(false);

  const startDrawing = (e) => {
    setIsDrawing(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (mode === 'comment') {
      setShowCommentInput(true);
    }
  };

  const addAnnotation = (type, data) => {
    const newAnnotation = {
      id: Date.now(),
      type,
      data,
      timestamp: new Date().toLocaleString('de-DE')
    };
    setAnnotations(prev => [...prev, newAnnotation]);
  };

  const deleteAnnotation = (id) => {
    setAnnotations(prev => prev.filter(a => a.id !== id));
    toast.success('Annotation gelöscht');
  };

  const exportAnnotations = () => {
    const annotationText = annotations
      .map(a => `[${a.type.toUpperCase()}] ${a.timestamp}\n${JSON.stringify(a.data, null, 2)}`)
      .join('\n\n---\n\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(annotationText));
    element.setAttribute('download', 'annotations.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Annotationen exportiert');
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PencilLine className="w-5 h-5 text-indigo-600" />
            PDF-Annotationen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode Selection */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={mode === 'highlight' ? 'default' : 'outline'}
              onClick={() => setMode('highlight')}
              className="flex-1"
            >
              <PencilLine className="w-4 h-4 mr-2" />
              Markieren
            </Button>
            <Button
              size="sm"
              variant={mode === 'comment' ? 'default' : 'outline'}
              onClick={() => setMode('comment')}
              className="flex-1"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Kommentar
            </Button>
          </div>

          {/* PDF Viewer Placeholder */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 bg-gray-50 text-center">
            <p className="text-gray-500 text-sm">
              📄 PDF-Viewer mit Annotations-Feature
            </p>
            {fileUrl && (
              <p className="text-xs text-gray-400 mt-2">{fileUrl.substring(0, 50)}...</p>
            )}
          </div>

          {/* Comment Input */}
          {showCommentInput && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Kommentar eingeben..."
                className="w-full text-sm p-2 border rounded mb-2"
                rows={3}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    if (commentText) {
                      addAnnotation('comment', { text: commentText });
                      setCommentText('');
                      setShowCommentInput(false);
                      toast.success('Kommentar hinzugefügt');
                    }
                  }}
                >
                  Speichern
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowCommentInput(false)}
                >
                  Abbrechen
                </Button>
              </div>
            </div>
          )}

          {/* Annotations List */}
          {annotations.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              <p className="text-sm font-medium text-gray-700">
                {annotations.length} Annotation{annotations.length !== 1 ? 'en' : ''}
              </p>
              {annotations.map(annotation => (
                <div key={annotation.id} className="p-2 bg-gray-50 rounded border border-gray-200 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <span className="inline-block px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded mb-1">
                        {annotation.type}
                      </span>
                      <p className="text-gray-700 text-xs mt-1">{annotation.data.text}</p>
                      <p className="text-gray-400 text-xs mt-1">{annotation.timestamp}</p>
                    </div>
                    <button
                      onClick={() => deleteAnnotation(annotation.id)}
                      className="text-red-600 hover:text-red-800 text-lg"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              <Button
                size="sm"
                variant="outline"
                onClick={exportAnnotations}
                className="w-full mt-2"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportieren
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}