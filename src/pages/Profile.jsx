import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { User, Mail, Briefcase, DollarSign } from 'lucide-react';
import { KIFloatingButton } from '../components/integrations/ki';

export default function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        full_name: '',
        job_title: '',
        department: '',
        hourly_rate: ''
    });

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const userData = await base44.auth.me();
            setUser(userData);
            setFormData({
                full_name: userData.full_name || '',
                job_title: userData.job_title || '',
                department: userData.department || '',
                hourly_rate: userData.hourly_rate || ''
            });
        } catch (error) {
            toast.error('Fehler beim Laden der Benutzerdaten');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await base44.auth.updateMe(formData);
            toast.success('Profil aktualisiert');
            loadUser();
        } catch (error) {
            toast.error('Fehler beim Aktualisieren');
        }
    };

    if (loading) {
        return (
            <AuthGuard>
                <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </AuthGuard>
        );
    }

    return (
        <AuthGuard>
            <FeatureGate requiredTier="free" featureName="Profil">
                <div className="min-h-screen bg-gray-50 p-6">
                    <div className="max-w-3xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <User className="w-8 h-8 text-blue-600" />
                            Mein Profil
                        </h1>
                        <p className="text-gray-600">
                            Verwalten Sie Ihre persönlichen Informationen und Einstellungen
                        </p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Profil-Informationen</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                        <Mail className="w-4 h-4" />
                                        E-Mail
                                    </div>
                                    <p className="font-medium">{user?.email}</p>
                                </div>

                                <div>
                                    <Label>Vollständiger Name</Label>
                                    <Input
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                                        placeholder="Ihr Name"
                                    />
                                </div>

                                <div>
                                    <Label>Berufsbezeichnung</Label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            value={formData.job_title}
                                            onChange={(e) => setFormData({...formData, job_title: e.target.value})}
                                            placeholder="z.B. Senior Developer"
                                            className="pl-10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label>Abteilung</Label>
                                    <Input
                                        value={formData.department}
                                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                                        placeholder="z.B. Entwicklung"
                                    />
                                </div>

                                <div>
                                    <Label>Stundensatz (€/h)</Label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formData.hourly_rate}
                                            onChange={(e) => setFormData({...formData, hourly_rate: e.target.value})}
                                            placeholder="z.B. 75.00"
                                            className="pl-10"
                                        />
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Ihr Standard-Stundensatz für Zeitabrechnung
                                    </p>
                                </div>

                                <Button type="submit" className="w-full">
                                    Profil speichern
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <KIFloatingButton 
                        context={{
                            page: 'profile',
                            user_email: user?.email
                        }}
                    />
                    </div>
                </div>
            </FeatureGate>
        </AuthGuard>
    );
}