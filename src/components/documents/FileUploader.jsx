import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Upload, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function FileUploader({ entityType, entityId, onUploadComplete }) {
    const [file, setFile] = useState(null);
    const [description, setDescription] = useState('');
    const [uploading, setUploading] = useState(false);
    const queryClient = useQueryClient();

    const uploadMutation = useMutation({
        mutationFn: async ({ file, description }) => {
            const user = await base44.auth.me();
            
            // Upload file to storage
            const { data: uploadData } = await base44.integrations.Core.UploadFile({ file });
            
            // Create document record
            return await base44.entities.DocumentAttachment.create({
                related_entity_type: entityType,
                related_entity_id: entityId,
                file_name: file.name,
                file_url: uploadData.file_url,
                file_size: file.size,
                file_type: file.type,
                uploaded_by_email: user.email,
                description: description || null
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['documents', entityType, entityId]);
            setFile(null);
            setDescription('');
            toast.success('Dokument erfolgreich hochgeladen');
            if (onUploadComplete) onUploadComplete();
        },
        onError: (error) => {
            toast.error('Upload fehlgeschlagen: ' + error.message);
        }
    });

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
                toast.error('Datei zu groß. Maximum: 10MB');
                return;
            }
            setFile(selectedFile);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        try {
            await uploadMutation.mutateAsync({ file, description });
        } finally {
            setUploading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Upload className="w-5 h-5" />
                    Dokument hochladen
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label>Datei auswählen</Label>
                    <Input
                        type="file"
                        onChange={handleFileChange}
                        className="cursor-pointer"
                    />
                    {file && (
                        <div className="mt-2 p-2 bg-gray-50 rounded flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-700">{file.name}</span>
                            <span className="text-xs text-gray-500">
                                ({(file.size / 1024).toFixed(1)} KB)
                            </span>
                        </div>
                    )}
                </div>

                <div>
                    <Label>Beschreibung (optional)</Label>
                    <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Beschreibung des Dokuments..."
                        rows={2}
                    />
                </div>

                <Button
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="w-full"
                >
                    {uploading ? 'Wird hochgeladen...' : 'Hochladen'}
                </Button>
            </CardContent>
        </Card>
    );
}