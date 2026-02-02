import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import { useOrg } from '../components/contexts/OrgContext';
import useAuth from '../components/useAuth';
import MetaTags from '../components/seo/MetaTags';
import TrustBadges from '../components/seo/TrustBadges';
import Testimonials from '../components/seo/Testimonials';
import { useRealtimeTasks } from '../components/hooks/useRealtimeSubscription';
import AccessGate from '../components/AccessGate';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import SubscriptionBanner from '../components/hausmeister/SubscriptionBanner';
import TechnicianQuickActions from '../components/mobile/TechnicianQuickActions';
import AssetStatusWidget from '../components/assets/AssetStatusWidget';
import MobileAssetCard from '../components/mobile/MobileAssetCard';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { KIFloatingButton } from '../components/integrations/ki';
import MietrechtChatWidget from '../components/hausmeister/MietrechtChatWidget';
import StripePricingDisplay from '../components/pricing/StripePricingDisplay';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    AlertTriangle, 
    Clock, 
    CheckCircle2,
    Gauge,
    Snowflake,
    ClipboardCheck,
    Camera,
    Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '../utils';

export default function HausmeisterDashboard() {
    const { user } = useAuth();
    const { selectedOrgId, loading: orgLoading } = useOrg();
    const [stats, setStats] = useState({
        open: 0,
        urgent: 0,
        hoursToday: 0
    });
    const [emergencyTasks, setEmergencyTasks] = useState([]);
    const [todaysTasks, setTodaysTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.email && selectedOrgId) {
            loadDashboardData();
        }
    }, [user, selectedOrgId]);

    // Real-time Updates für Dashboard
    useRealtimeTasks(selectedOrgId, (payload) => {
        loadDashboardData();
    });

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Hole user profile
            const { data: profile, error: profileError } = await supabase
                .from('user_profiles')
                .select('id')
                .eq('email', user.email)
                .maybeSingle();

            if (profileError) {
                console.error('Profile load error:', profileError);
                setLoading(false);
                return;
            }

            if (!profile) {
                setLoading(false);
                return;
            }

            const userId = profile.id;

            // Lade Aufgaben-Statistiken
            const { data: tasks, error: tasksError } = await supabase
                .from('maintenance_tasks')
                .select('*')
                .eq('org_id', selectedOrgId)
                .eq('assigned_to', userId)
                .in('status', ['open', 'in_progress']);
            
            if (tasksError) {
                console.error('Tasks load error:', tasksError);
                setLoading(false);
                return;
            }

            // Zähle offene und dringende
            const open = tasks?.length || 0;
            const urgent = tasks?.filter(t => t.priority === 'dringend').length || 0;
            const emergency = tasks?.filter(t => t.priority === 'notfall') || [];

            // Lade heutige Zeiteinträge
            const today = new Date().toISOString().split('T')[0];
            const { data: timeEntries, error: timeError } = await supabase
                .from('time_entries')
                .select('duration_minutes')
                .eq('user_id', userId)
                .gte('start_time', today + 'T00:00:00')
                .lte('start_time', today + 'T23:59:59');
            
            if (timeError) {
                console.error('Time entries error:', timeError);
            }

            const totalMinutes = timeEntries?.reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0) || 0;
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;

            setStats({
                open,
                urgent,
                hoursToday: `${hours}:${minutes.toString().padStart(2, '0')}`
            });

            setEmergencyTasks(emergency);

            // Heutige Aufgaben
            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59);
            const { data: todayTasks, error: todayError } = await supabase
                .from('maintenance_tasks')
                .select('*')
                .eq('org_id', selectedOrgId)
                .eq('assigned_to', userId)
                .in('status', ['open', 'in_progress'])
                .lte('due_date', todayEnd.toISOString())
                .order('priority', { ascending: false })
                .limit(5);
            
            if (todayError) {
                console.error('Today tasks error:', todayError);
            }

            setTodaysTasks(todayTasks || []);
        } catch (error) {
            console.error('Error loading dashboard:', error);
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

    if (loading || orgLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Wird geladen...</p>
                </div>
            </div>
        );
    }

    return (
        <AccessGate>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-20 md:pb-24">
                <MetaTags 
                    title="HausmeisterPro Dashboard | Aufgaben & Verwaltung"
                    description="Verwalte deine Aufgaben, Gebäude und Team. Echtzeit-Zusammenarbeit mit vollständiger Offline-Unterstützung."
                />
                <HausmeisterHeader />

                <div className="p-4 sm:p-6 max-w-7xl mx-auto">
                    {/* Begrüßung */}
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Hallo {user?.full_name?.split(' ')[0] || 'Hausmeister'}!
                        </h1>
                        <p className="text-gray-600">Hier ist deine Übersicht für heute</p>
                    </div>

                    {/* Subscription Banner */}
                    <SubscriptionBanner />

                {/* Notfall-Button */}
                <Link to={createPageUrl('NewTask') + '?priority=notfall'}>
                    <Button 
                        size="lg" 
                        className="w-full mb-6 bg-red-600 hover:bg-red-700 text-white font-bold py-4 shadow-lg"
                    >
                        <Bell className="w-5 h-5 mr-2 animate-pulse" />
                        NOTFALL MELDEN
                    </Button>
                </Link>

                {/* Stat Cards */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
                    <Card className="p-3 sm:p-4 text-center hover:shadow-lg transition-shadow">
                        <div className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.open}</div>
                        <div className="text-xs text-gray-600 mt-1">Offen</div>
                    </Card>
                    <Card className="p-3 sm:p-4 text-center hover:shadow-lg transition-shadow">
                        <div className="text-2xl sm:text-3xl font-bold text-orange-600 flex items-center justify-center gap-1">
                            {stats.urgent}
                            {stats.urgent > 0 && <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">Dringend</div>
                    </Card>
                    <Card className="p-3 sm:p-4 text-center hover:shadow-lg transition-shadow">
                        <div className="text-xl sm:text-2xl font-bold text-emerald-600">{stats.hoursToday}</div>
                        <div className="text-xs text-gray-600 mt-1">Heute</div>
                    </Card>
                </div>

                {/* Notfall Section */}
                {emergencyTasks.length > 0 && (
                    <div className="mb-6">
                        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <AlertTriangle className="w-5 h-5 text-red-600" />
                                <h2 className="font-bold text-red-900">NOTFALL</h2>
                            </div>
                            <div className="space-y-2">
                                {emergencyTasks.map(task => (
                                    <Link 
                                        key={task.id} 
                                        to={createPageUrl('TaskDetail') + `?id=${task.id}`}
                                    >
                                        <Card className="p-3 hover:shadow-md transition-shadow bg-white">
                                            <div className="font-semibold text-gray-900">{task.title}</div>
                                            <div className="text-sm text-gray-600 mt-1">
                                                {task.building_name} {task.unit_name && `, ${task.unit_name}`}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                Seit {new Date(task.created_at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Meine Aufgaben heute */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-bold text-gray-900">Meine Aufgaben heute</h2>
                        <Link 
                            to={createPageUrl('Tasks')} 
                            className="text-sm text-emerald-600 font-medium"
                        >
                            Alle ansehen
                        </Link>
                    </div>

                    {todaysTasks.length === 0 ? (
                        <Card className="p-6 text-center">
                            <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                            <p className="text-gray-500">Keine Aufgaben für heute</p>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {todaysTasks.map(task => (
                                <Link 
                                    key={task.id} 
                                    to={createPageUrl('TaskDetail') + `?id=${task.id}`}
                                >
                                    <Card className="p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-lg">{priorityIcons[task.priority] || '📋'}</span>
                                                    <Badge className={priorityColors[task.priority] || 'bg-gray-100'}>
                                                        {task.priority?.toUpperCase()}
                                                    </Badge>
                                                </div>
                                                <h3 className="font-semibold text-gray-900">{task.title}</h3>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    📍 {task.buildings?.street} {task.buildings?.house_number}, {task.buildings?.city}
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
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Actions for Technicians */}
                <FeatureGate requiredTier="starter" featureName="Techniker-Schnellaktionen">
                  <div className="mb-6">
                      <TechnicianQuickActions />
                  </div>
                </FeatureGate>

                {/* Asset Status Widget */}
                <FeatureGate requiredTier="pro" featureName="Asset-Status Übersicht">
                  <div className="mb-6">
                      <AssetStatusWidget />
                  </div>
                </FeatureGate>

                {/* Stripe Pricing Display */}
                <div className="mb-6">
                    <StripePricingDisplay />
                </div>

                {/* Schnellaktionen */}
                <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-3">Erfassungsaktionen</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <Link to={createPageUrl('CaptureMeter')}>
                            <Card className="p-3 sm:p-4 text-center hover:shadow-md transition-all active:scale-95">
                                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                                    <Gauge className="w-6 h-6 text-blue-600" />
                                </div>
                                <p className="text-xs font-medium text-gray-700">Zähler</p>
                            </Card>
                        </Link>
                        <Link to={createPageUrl('CaptureWinter')}>
                            <Card className="p-3 sm:p-4 text-center hover:shadow-md transition-all active:scale-95">
                                <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                                    <Snowflake className="w-6 h-6 text-cyan-600" />
                                </div>
                                <p className="text-xs font-medium text-gray-700">Winter</p>
                            </Card>
                        </Link>
                        <Link to={createPageUrl('CaptureInspection')}>
                            <Card className="p-3 sm:p-4 text-center hover:shadow-md transition-all active:scale-95">
                                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                                    <ClipboardCheck className="w-6 h-6 text-orange-600" />
                                </div>
                                <p className="text-xs font-medium text-gray-700">Prüfung</p>
                            </Card>
                        </Link>
                        <Link to={createPageUrl('CapturePhoto')}>
                            <Card className="p-3 sm:p-4 text-center hover:shadow-md transition-all active:scale-95">
                                <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                                    <Camera className="w-6 h-6 text-pink-600" />
                                </div>
                                <p className="text-xs font-medium text-gray-700">Foto</p>
                            </Card>
                        </Link>
                    </div>
                </div>
                </div>

                <KIFloatingButton 
                    context={{
                        page: 'dashboard',
                        org_id: selectedOrgId,
                        user_name: user?.full_name,
                        open_tasks: stats.open,
                        urgent_tasks: stats.urgent,
                        today_tasks: todaysTasks.length
                    }}
                />
                <MietrechtChatWidget />
                <BottomNav />
                </div>
                </AccessGate>
                );
                }