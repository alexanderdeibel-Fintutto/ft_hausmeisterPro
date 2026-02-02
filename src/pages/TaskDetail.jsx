import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import useOfflineStorage, { useOfflineTasks } from '../components/hooks/useOfflineStorage';
import syncQueue from '../components/services/sync-queue';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { KIFloatingButton } from '../components/integrations/ki';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
    Clock, 
    MapPin,
    Phone,
    Play,
    Camera,
    MessageSquare,
    CheckCircle2,
    ArrowLeft,
    AlertCircle,
    Wifi
} from 'lucide-react';
import { createPageUrl } from '../utils';
import TimeTracker from '../components/hausmeister/TimeTracker.jsx';
import TaskPhotoGallery from '../components/hausmeister/TaskPhotoGallery.jsx';
import MaterialUsageForm from '../components/hausmeister/MaterialUsageForm.jsx';
import TaskCollaborationPanel from '../components/tasks/TaskCollaborationPanel.jsx';
import TaskAssignmentDialog from '../components/tasks/TaskAssignmentDialog.jsx';
import CostEntryForm from '../components/budget/CostEntryForm.jsx';
import CostCaptureForm from '../components/mobile/CostCaptureForm.jsx';
import OfflineSyncStatus from '../components/mobile/OfflineSyncStatus.jsx';
import DocumentManager from '../components/documents/DocumentManager.jsx';
import TaskChatWidget from '../components/messaging/TaskChatWidget';
import { toast } from 'sonner';

export default function TaskDetail() {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const taskId = searchParams.get('id');
    const { isOnline, syncStatus, storage } = useOfflineStorage();
    
    const [task, setTask] = useState(null);
    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [photos, setPhotos] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        if (taskId) {
            loadTask();
        }
    }, [taskId]);

    const loadTask = async () => {
        try {
            setLoading(true);

            // Load user profile
            const { data: userProfile } = await supabase
                .from('user_profiles')
                .select('id')
                .eq('email', user.email)
                .single();
            
            setProfile(userProfile);

            const { data } = await supabase
                .from('maintenance_tasks')
                .select(`
                    *,
                    buildings (
                        name,
                        street,
                        house_number,
                        zip,
                        city,
                        latitude,
                        longitude
                    ),
                    units (
                        name,
                        floor,
                        current_tenant_id
                    )
                `)
                .eq('id', taskId)
                .single();

            setTask(data);

            // Lade Mieter falls vorhanden
            if (data?.units?.current_tenant_id) {
                const { data: tenantData } = await supabase
                    .from('tenants')
                    .select('*')
                    .eq('id', data.units.current_tenant_id)
                    .single();
                
                setTenant(tenantData);
            }

            // Load photos
            const { data: photoData } = await supabase
                .from('task_photos')
                .select('*')
                .eq('task_id', taskId)
                .order('taken_at', { ascending: false });
            
            setPhotos(photoData || []);

            // Load materials
            const { data: materialData } = await supabase
                .from('materials_used')
                .select('*')
                .eq('task_id', taskId)
                .order('created_at', { ascending: false });
            
            setMaterials(materialData || []);
        } catch (error) {
            console.error('Error loading task:', error);
        } finally {
            setLoading(false);
        }
    };

    const startNavigation = () => {
        if (task?.buildings?.latitude && task?.buildings?.longitude) {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${task.buildings.latitude},${task.buildings.longitude}`;
            window.open(url, '_blank');
        }
    };

    const startWork = async () => {
        try {
            if (isOnline) {
                const { error } = await supabase
                    .from('maintenance_tasks')
                    .update({ status: 'in_progress' })
                    .eq('id', taskId);
                
                if (error) throw error;
            } else {
                // Offline: Lokales Update + Queue
                await storage.put('tasks', {
                    ...task,
                    status: 'in_progress'
                });
                
                await syncQueue.addToQueue({
                    type: 'task_status_update',
                    data: {
                        taskId,
                        status: 'in_progress',
                        completedBy: user?.email,
                        completedAt: new Date().toISOString()
                    }
                });
            }
            
            toast.success('Arbeit gestartet');
            loadTask();
        } catch (error) {
            console.error('Error starting work:', error);
            toast.error('Fehler beim Starten der Arbeit');
        }
    };

    const completeTask = async () => {
        try {
            if (!confirm('Aufgabe wirklich abschließen?')) return;

            if (isOnline) {
                // Online: direktes Speichern
                const { error } = await supabase
                    .from('maintenance_tasks')
                    .update({ 
                        status: 'completed',
                        completed_at: new Date().toISOString(),
                        completed_by: user?.email
                    })
                    .eq('id', taskId);
                
                if (error) throw error;
                toast.success('Aufgabe abgeschlossen!');
            } else {
                // Offline: Lokales Update + Queue
                await storage.put('tasks', {
                    ...task,
                    status: 'completed',
                    completed_at: new Date().toISOString(),
                    completed_by: user?.email
                });
                
                await syncQueue.addToQueue({
                    type: 'task_status_update',
                    data: {
                        taskId,
                        status: 'completed',
                        completedBy: user?.email,
                        completedAt: new Date().toISOString()
                    }
                });
                
                toast.success('Aufgabe aktualisiert (wird synchronisiert)');
            }
            
            setTimeout(() => navigate(createPageUrl('Tasks')), 1000);
        } catch (error) {
            console.error('Error completing task:', error);
            toast.error('Fehler beim Abschließen');
        }
    };

    const priorityColors = {
        notfall: 'bg-red-500 text-white',
        dringend: 'bg-orange-500 text-white',
        normal: 'bg-blue-500 text-white'
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-300">Aufgabe wird geladen...</p>
                </div>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <p className="text-gray-300">Aufgabe nicht gefunden</p>
                    <Button
                        onClick={() => navigate(createPageUrl('Tasks'))}
                        className="mt-4 bg-emerald-600"
                    >
                        Zurück zu Aufgaben
                    </Button>
                </div>
            </div>
        );
    }

    // Offline banner
    const offlineBanner = !isOnline && (
        <div className="bg-amber-900/30 border border-amber-700 rounded-lg p-3 mb-4 flex items-center gap-2">
            <Wifi className="w-4 h-4 text-amber-400 line-through" />
            <span className="text-sm text-amber-300">Im Offline-Modus - Änderungen werden synchronisiert</span>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-900 pb-20">
            <HausmeisterHeader />

            <FeatureGate requiredTier="starter" featureName="Aufgabenverwaltung">
            <div className="p-4">
                <OfflineSyncStatus />
                {/* Offline Banner */}
                {offlineBanner}

                {/* Back Button */}
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-600 mb-4"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Zurück
                </button>

                {/* Priority Banner */}
                <div className={`${priorityColors[task.priority]} p-4 rounded-t-xl text-center font-bold text-lg`}>
                    {task.priority?.toUpperCase()}
                </div>

                {/* Main Info */}
                <Card className="rounded-t-none p-6 mb-4">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">{task.title}</h1>
                    
                    <div className="flex items-center gap-2 mb-4">
                        <Badge variant="outline">{task.status}</Badge>
                        {task.due_date && (
                            <Badge variant="outline" className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(task.due_date).toLocaleDateString('de-DE')}
                            </Badge>
                        )}
                    </div>

                    {/* Location */}
                    <div className="space-y-3 mb-6">
                        <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="font-medium text-gray-900">{task.buildings?.name || 'Objekt'}</p>
                                <p className="text-sm text-gray-600">
                                    {task.buildings?.street} {task.buildings?.house_number}
                                </p>
                                <p className="text-sm text-gray-600">
                                    {task.buildings?.zip} {task.buildings?.city}
                                </p>
                                {task.units?.name && (
                                    <p className="text-sm text-gray-600 mt-1">
                                        {task.units.name}
                                        {task.units.floor !== null && ` (${task.units.floor}. OG)`}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Navigation Button */}
                    {task.buildings?.latitude && task.buildings?.longitude && (
                        <Button 
                            onClick={startNavigation}
                            className="w-full mb-4 bg-blue-600 hover:bg-blue-700"
                        >
                            <MapPin className="w-4 h-4 mr-2" />
                            Navigation starten
                        </Button>
                    )}

                    {/* Tenant Info */}
                    {tenant && (
                        <div className="border-t pt-4 mt-4">
                            <h3 className="font-semibold text-gray-900 mb-2">Mieter</h3>
                            <p className="text-sm text-gray-700">
                                {tenant.first_name} {tenant.last_name}
                            </p>
                            {tenant.phone && (
                                <a 
                                    href={`tel:${tenant.phone}`}
                                    className="flex items-center gap-2 text-sm text-emerald-600 mt-1"
                                >
                                    <Phone className="w-4 h-4" />
                                    {tenant.phone}
                                </a>
                            )}
                        </div>
                    )}

                    {/* Description */}
                    {task.description && (
                        <div className="border-t pt-4 mt-4">
                            <h3 className="font-semibold text-gray-900 mb-2">Beschreibung</h3>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{task.description}</p>
                        </div>
                    )}
                </Card>

                {/* Time Tracker */}
                {task.status !== 'abgeschlossen' && profile && (
                    <div className="mb-4">
                        <TimeTracker 
                            taskId={taskId}
                            userId={profile.id}
                            orgId={task.org_id}
                        />
                    </div>
                )}

                {/* Photos */}
                <div className="mb-4">
                    <TaskPhotoGallery 
                        taskId={taskId}
                        photos={photos}
                        onPhotosUpdated={loadTask}
                    />
                </div>

                {/* Materials */}
                <div className="mb-4">
                    <MaterialUsageForm 
                        taskId={taskId}
                        materials={materials}
                        onMaterialsUpdated={loadTask}
                    />
                </div>

                {/* Cost Tracking */}
                <div className="mb-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-3">Mobile Kostenerfassung</h3>
                        <CostCaptureForm
                            taskId={taskId}
                            buildingId={task.building_id}
                            orgId={task.org_id}
                            userId={profile?.id}
                            onSuccess={loadTask}
                        />
                    </div>
                </div>

                {/* Documents */}
                <div className="mb-4 p-4 bg-purple-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Dokumente</h3>
                    <DocumentManager
                        taskId={taskId}
                        buildingId={task.building_id}
                        orgId={task.org_id}
                        currentUserEmail={user.email}
                    />
                </div>

                {/* Task Chat */}
                <div className="mb-4">
                    <TaskChatWidget
                        taskId={taskId}
                        taskTitle={task.title}
                        orgId={task.org_id}
                        buildingId={task.building_id}
                    />
                </div>

                {/* Collaboration Panel */}
                <div className="mb-4">
                    <TaskCollaborationPanel
                        taskId={taskId}
                        orgId={task.org_id}
                        userId={profile?.id}
                    />
                </div>

                {/* Task Assignment */}
                {task.status !== 'completed' && (
                    <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-3">Zuweisen</h3>
                        <TaskAssignmentDialog
                            taskId={taskId}
                            currentAssignee={task.assigned_to}
                            orgId={task.org_id}
                            onAssignmentChange={loadTask}
                        />
                    </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                    {task.status === 'open' && (
                        <Button 
                            onClick={startWork}
                            className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-lg"
                        >
                            <Play className="w-5 h-5 mr-2" />
                            Arbeit starten
                        </Button>
                    )}

                    {task.status !== 'completed' && task.status !== 'cancelled' && (
                        <Button 
                            onClick={completeTask}
                            className="w-full h-14 bg-green-600 hover:bg-green-700 text-lg"
                        >
                            <CheckCircle2 className="w-5 h-5 mr-2" />
                            Aufgabe abschließen
                        </Button>
                    )}
                </div>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'task_detail',
                    task_id: taskId,
                    task_title: task?.title,
                    task_priority: task?.priority,
                    task_status: task?.status,
                    building: task?.buildings?.name,
                    photos_count: photos.length,
                    materials_count: materials.length
                }}
            />

            <BottomNav />
            </FeatureGate>
        </div>
    );
}