import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { FileText, Download, Trash2, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function DocumentList({ entityType, entityId }) {
    const queryClient = useQueryClient();

    const { data: documents = [] } = useQuery({
        queryKey: ['documents', entityType, entityId],
        queryFn: () => base44.entities.DocumentAttachment.filter({
            related_entity_type: entityType,
            related_entity_id: entityId
        }, '-created_date', 100)
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.DocumentAttachment.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['documents', entityType, entityId]);
            toast.success('Dokument gelöscht');
        }
    });

    const getFileIcon = (fileType) => {
        if (fileType?.includes('pdf')) return '📄';
        if (fileType?.includes('image')) return '🖼️';
        if (fileType?.includes('word') || fileType?.includes('document')) return '📝';
        if (fileType?.includes('excel') || fileType?.includes('sheet')) return '📊';
        if (fileType?.includes('zip') || fileType?.includes('archive')) return '📦';
        return '📎';
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    if (documents.length === 0) {
        return (
            <Card>
                <CardContent className="p-6 text-center text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>Keine Dokumente vorhanden</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="w-5 h-5" />
                    Dokumente ({documents.length})
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {documents.map(doc => (
                        <div key={doc.id} className="p-3 border rounded-lg hover:bg-gray-50">
                            <div className="flex items-start gap-3">
                                <div className="text-2xl">{getFileIcon(doc.file_type)}</div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-gray-900 truncate">
                                        {doc.file_name}
                                    </h4>
                                    {doc.description && (
                                        <p className="text-sm text-gray-600 mt-1">{doc.description}</p>
                                    )}
                                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                                        <span>{formatFileSize(doc.file_size)}</span>
                                        <span>•</span>
                                        <span>{doc.uploaded_by_email}</span>
                                        <span>•</span>
                                        <span>
                                            {formatDistanceToNow(new Date(doc.created_date), { 
                                                addSuffix: true,
                                                locale: de 
                                            })}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        asChild
                                    >
                                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        asChild
                                    >
                                        <a href={doc.file_url} download={doc.file_name}>
                                            <Download className="w-4 h-4" />
                                        </a>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => deleteMutation.mutate(doc.id)}
                                    >
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}