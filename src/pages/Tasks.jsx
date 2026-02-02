import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import { useOrg } from '../components/contexts/OrgContext';
import useAuth from '../components/useAuth';
import { useRealtimeTasks } from '../components/hooks/useRealtimeSubscription';
import useOfflineStorage from '../components/hooks/useOfflineStorage';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import TaskSwipeActions from '../components/hausmeister/TaskSwipeActions.jsx';
import TaskFilterPanel from '../components/hausmeister/TaskFilterPanel.jsx';
import { KIFloatingButton } from '../components/integrations/ki';
import MietrechtChatWidget from '../components/hausmeister/MietrechtChatWidget';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Clock, 
    Filter,
    Plus,
    RefreshCw,
    Wifi
} from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function Tasks() {
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    const { isOnline, storage } = useOfflineStorage();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFilter, setShowFilter] = useState(false);
    const [currentFilters, setCurrentFilters] = useState({
        priority: searchParams.get('priority') || 'alle',
        building: 'alle'
    });

    const activeTab = searchParams.get('status') || 'offen';

    useEffect(() => {
        if (user?.email && selectedOrgId) {
            loadTasks();
        }
    }, [user, selectedOrgId, searchParams]);

    const loadTasks = async () => {
        try {
            setLoading(true);

            if (isOnline) {
                // Online: Fetch from Supabase
                const { data: profile } = await supabase
                    .from('user_profiles')
                    .select('id')
                    .eq('email', user.email)
                    .single();

                if (!profile) return;

                let query = supabase
                    .from('maintenance_tasks')
                    .select(`
                        *,
                        buildings (name, street, house_number, city),
                        units (name, floor)
                    `)
                    .eq('org_id', selectedOrgId)
                    .eq('assigned_to', profile.id);

                // Filter nach Status-Tab
                const status = searchParams.get('status') || 'offen';
                if (status === 'offen') {
                    query = query.eq('status', 'offen');
                } else if (status === 'in_arbeit') {
                    query = query.eq('status', 'in_arbeit');
                } else if (status === 'erledigt') {
                    query = query.eq('status', 'abgeschlossen');
                }

                // Weitere Filter
                if (currentFilters.priority && currentFilters.priority !== 'alle') {
                    query = query.eq('priority', currentFilters.priority);
                }

                const { data } = await query.order('priority', { ascending: false }).order('due_date', { ascending: true });

                setTasks(data || []);
                // Cache tasks for offline use
                if (data) {
                    await storage.put('cached_tasks', data);
                }
            } else {
                // Offline: Load from cache
                const cachedTasks = await storage.get('cached_tasks');
                setTasks(cachedTasks || []);
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            // Fallback to cache
            const cachedTasks = await storage.get('cached_tasks');
            setTasks(cachedTasks || []);
        } finally {
            setLoading(false);
        }
    };

    const priorityColors = {
        notfall: 'bg-red-100 text-red-800 border-red-200',
        dringend: 'bg-orange-100 text-orange-800 border-orange-200',
        normal: 'bg-blue-100 text-blue-800 border-blue-200'
    };

    const priorityIcons = {
        notfall: '🚨',
        dringend: '⚠️',
        normal: '📋'
    };

    const changeTab = (status) => {
        setSearchParams({ status });
    };

    const applyFilters = (filters) => {
        setCurrentFilters(filters);
        loadTasks();
    };

    // Real-time Updates für Tasks
    useRealtimeTasks(selectedOrgId, (payload) => {
        loadTasks();
        if (payload.eventType === 'INSERT') {
            toast.info('Neue Aufgabe verfügbar');
        }
    });

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <HausmeisterHeader />

            <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-bold text-gray-900">Aufgaben</h1>
                    <div className="flex gap-2 items-center">
                        {!isOnline && <Wifi className="w-4 h-4 text-amber-400 line-through" />}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={loadTasks}
                        >
                            <RefreshCw className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFilter(!showFilter)}
                        >
                            <Filter className="w-4 h-4 mr-1" />
                            Filter
                        </Button>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={changeTab} className="mb-4">
                    <TabsList className="grid grid-cols-3 w-full">
                        <TabsTrigger value="offen">Offen</TabsTrigger>
                        <TabsTrigger value="in_arbeit">In Arbeit</TabsTrigger>
                        <TabsTrigger value="erledigt">Erledigt</TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* Task List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : tasks.length === 0 ? (
                    <Card className="p-8 text-center">
                        <p className="text-gray-500">Keine Aufgaben gefunden</p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {tasks.map(task => (
                            <TaskSwipeActions
                                key={task.id}
                                onComplete={async () => {
                                    try {
                                        const updateData = { status: 'abgeschlossen', completed_at: new Date().toISOString() };
                                        
                                        if (isOnline) {
                                            await supabase
                                                .from('maintenance_tasks')
                                                .update(updateData)
                                                .eq('id', task.id);
                                        } else {
                                            // Offline: Update local cache + queue
                                            const updatedTask = { ...task, ...updateData };
                                            setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
                                            await storage.put('cached_tasks', tasks.map(t => t.id === task.id ? updatedTask : t));
                                        }
                                        
                                        toast.success('Aufgabe erledigt!');
                                    } catch (error) {
                                        toast.error('Fehler beim Aktualisieren');
                                    }
                                }}
                                onViewDetails={() => navigate(createPageUrl('TaskDetail') + `?id=${task.id}`)}
                            >
                                <Card 
                                    className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                                    onClick={() => navigate(createPageUrl('TaskDetail') + `?id=${task.id}`)}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">{priorityIcons[task.priority] || '📋'}</span>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge className={priorityColors[task.priority] || 'bg-gray-100'}>
                                                    {task.priority?.toUpperCase()}
                                                </Badge>
                                            </div>
                                            <h3 className="font-semibold text-gray-900">{task.title}</h3>
                                            <p className="text-sm text-gray-600 mt-1">
                                                📍 {task.buildings?.street} {task.buildings?.house_number}
                                                {task.units?.name && `, ${task.units.name}`}
                                            </p>
                                            {task.due_date && (
                                                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    Fällig: {new Date(task.due_date).toLocaleDateString('de-DE')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </TaskSwipeActions>
                        ))}
                    </div>
                )}
            </div>

            {/* FAB */}
            <Link to={createPageUrl('NewTask')}>
                <button className="fixed bottom-24 right-4 w-14 h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg flex items-center justify-center">
                    <Plus className="w-6 h-6" />
                </button>
            </Link>

            {/* Filter Panel */}
            {showFilter && (
                <TaskFilterPanel
                    onClose={() => setShowFilter(false)}
                    onApplyFilters={applyFilters}
                    currentFilters={currentFilters}
                />
            )}

            <KIFloatingButton 
                context={{
                    page: 'tasks',
                    org_id: selectedOrgId,
                    task_count: tasks.length,
                    filter_status: activeTab,
                    current_filters: currentFilters
                }}
            />
            <MietrechtChatWidget />

            <BottomNav />
        </div>
    );
}