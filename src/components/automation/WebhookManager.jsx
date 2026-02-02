import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Webhook, Play, Pause, Activity } from 'lucide-react';
import { toast } from 'sonner';

export default function WebhookManager() {
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        url: '',
        entity_type: 'Task',
        events: ['updated'],
        secret: ''
    });

    const queryClient = useQueryClient();

    const { data: webhooks = [] } = useQuery({
        queryKey: ['webhooks'],
        queryFn: () => base44.entities.WebhookConfig.list('-created_date', 100)
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.WebhookConfig.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['webhooks']);
            setShowForm(false);
            resetForm();
            toast.success('Webhook erstellt');
        }
    });

    const toggleMutation = useMutation({
        mutationFn: ({ id, is_active }) => base44.entities.WebhookConfig.update(id, { is_active }),
        onSuccess: () => {
            queryClient.invalidateQueries(['webhooks']);
            toast.success('Webhook aktualisiert');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.WebhookConfig.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['webhooks']);
            toast.success('Webhook gelöscht');
        }
    });

    const resetForm = () => {
        setFormData({
            name: '',
            url: '',
            entity_type: 'Task',
            events: ['updated'],
            secret: ''
        });
    };

    const toggleEvent = (event) => {
        const newEvents = formData.events.includes(event)
            ? formData.events.filter(e => e !== event)
            : [...formData.events, event];
        setFormData({ ...formData, events: newEvents });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.events.length === 0) {
            toast.error('Mindestens ein Event muss ausgewählt werden');
            return;
        }
        createMutation.mutate(formData);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Webhook className="w-5 h-5" />
                        Webhook-Konfiguration
                    </CardTitle>
                    <Button onClick={() => setShowForm(!showForm)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Neuer Webhook
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {showForm && (
                    <form onSubmit={handleSubmit} className="space-y-4 mb-6 p-4 border rounded-lg bg-gray-50">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Webhook-Name</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Entitätstyp</Label>
                                <Input value={formData.entity_type} disabled />
                            </div>
                        </div>

                        <div>
                            <Label>Webhook-URL</Label>
                            <Input
                                type="url"
                                placeholder="https://api.example.com/webhook"
                                value={formData.url}
                                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <Label>Events</Label>
                            <div className="flex gap-2 mt-2">
                                {['created', 'updated', 'deleted', 'status_changed'].map((event) => (
                                    <Badge
                                        key={event}
                                        variant={formData.events.includes(event) ? 'default' : 'outline'}
                                        className="cursor-pointer"
                                        onClick={() => toggleEvent(event)}
                                    >
                                        {event}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Label>Secret (optional)</Label>
                            <Input
                                type="password"
                                placeholder="Für HMAC-Signatur"
                                value={formData.secret}
                                onChange={(e) => setFormData({ ...formData, secret: e.target.value })}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Wird verwendet, um Webhook-Requests zu signieren (X-Webhook-Signature Header)
                            </p>
                        </div>

                        <div className="flex gap-2 justify-end">
                            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                                Abbrechen
                            </Button>
                            <Button type="submit">Webhook erstellen</Button>
                        </div>
                    </form>
                )}

                <div className="space-y-3">
                    {webhooks.map((webhook) => (
                        <div key={webhook.id} className="p-4 border rounded-lg">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <h4 className="font-semibold flex items-center gap-2">
                                        {webhook.name}
                                        {webhook.is_active ? (
                                            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Aktiv</span>
                                        ) : (
                                            <span className="text-xs bg-gray-100 text-gray-800 px-2 py-0.5 rounded">Inaktiv</span>
                                        )}
                                    </h4>
                                    <p className="text-sm text-gray-600 mt-1 font-mono">{webhook.url}</p>
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {webhook.events.map((event) => (
                                            <Badge key={event} variant="outline" className="text-xs">
                                                {event}
                                            </Badge>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Activity className="w-3 h-3 text-green-500" />
                                            {webhook.success_count || 0} erfolgreich
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <Activity className="w-3 h-3 text-red-500" />
                                            {webhook.failure_count || 0} fehlgeschlagen
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => toggleMutation.mutate({ id: webhook.id, is_active: !webhook.is_active })}
                                    >
                                        {webhook.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => deleteMutation.mutate(webhook.id)}
                                    >
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {webhooks.length === 0 && !showForm && (
                        <div className="text-center py-8 text-gray-500">
                            <Webhook className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                            <p>Noch keine Webhooks konfiguriert</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}