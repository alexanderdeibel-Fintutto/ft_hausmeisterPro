import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { supabase } from '../components/services/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, User, Phone, Image } from 'lucide-react';
import { createPageUrl } from '../utils';
import useAuth from '../components/useAuth';

export default function Onboarding() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        avatar_url: ''
    });

    useEffect(() => {
        if (!user) {
            navigate(createPageUrl('Login'));
        }
    }, [user, navigate]);

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = async () => {
        if (step < 3) {
            setStep(step + 1);
        } else {
            await completeOnboarding();
        }
    };

    const completeOnboarding = async () => {
        setLoading(true);
        try {
            // Hole user_profile ID
            const { data: profile } = await supabase
                .from('user_profiles')
                .select('id')
                .eq('email', user.email)
                .single();

            if (!profile) {
                throw new Error('Profil nicht gefunden');
            }

            // Update Profil
            await supabase
                .from('user_profiles')
                .update({
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    phone: formData.phone,
                    avatar_url: formData.avatar_url,
                    display_name: `${formData.first_name} ${formData.last_name}`,
                    onboarding_completed: true,
                    onboarding_step: 3
                })
                .eq('id', profile.id);

            navigate(createPageUrl('HausmeisterDashboard'));
        } catch (error) {
            console.error('Onboarding error:', error);
            alert('Fehler beim Speichern. Bitte versuchen Sie es erneut.');
        } finally {
            setLoading(false);
        }
    };

    const canProceed = () => {
        if (step === 1) return formData.first_name && formData.last_name;
        if (step === 2) return true; // Telefon ist optional
        if (step === 3) return true; // Avatar ist optional
        return false;
    };

    const progress = (step / 3) * 100;

    return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white p-4">
            <div className="max-w-md mx-auto pt-8">
                {/* Progress */}
                <div className="mb-8">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Schritt {step} von 3</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Content */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 min-h-[400px] flex flex-col">
                    {step === 1 && (
                        <div className="flex-1">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                                    <User className="w-8 h-8 text-emerald-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    Willkommen!
                                </h2>
                                <p className="text-gray-600">
                                    Wie heißt du?
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Vorname *
                                    </label>
                                    <Input
                                        value={formData.first_name}
                                        onChange={(e) => updateField('first_name', e.target.value)}
                                        placeholder="Max"
                                        className="h-12"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nachname *
                                    </label>
                                    <Input
                                        value={formData.last_name}
                                        onChange={(e) => updateField('last_name', e.target.value)}
                                        placeholder="Mustermann"
                                        className="h-12"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="flex-1">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                                    <Phone className="w-8 h-8 text-emerald-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    Wie können wir dich erreichen?
                                </h2>
                                <p className="text-gray-600">
                                    Optional, aber empfohlen
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Telefonnummer
                                </label>
                                <Input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => updateField('phone', e.target.value)}
                                    placeholder="+49 123 456789"
                                    className="h-12"
                                />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="flex-1">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                                    <Image className="w-8 h-8 text-emerald-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    Fast fertig!
                                </h2>
                                <p className="text-gray-600">
                                    Möchtest du ein Profilbild hochladen?
                                </p>
                            </div>

                            <div className="text-center">
                                <p className="text-sm text-gray-500 mb-4">
                                    Du kannst das später in den Einstellungen hinzufügen
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="flex gap-3 mt-8">
                        {step > 1 && (
                            <Button
                                variant="outline"
                                onClick={() => setStep(step - 1)}
                                className="h-12"
                            >
                                <ChevronLeft className="w-4 h-4 mr-1" />
                                Zurück
                            </Button>
                        )}
                        <Button
                            onClick={handleNext}
                            disabled={!canProceed() || loading}
                            className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700"
                        >
                            {loading ? 'Wird gespeichert...' : step === 3 ? 'Los geht\'s!' : 'Weiter'}
                            {step < 3 && <ChevronRight className="w-4 h-4 ml-1" />}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}