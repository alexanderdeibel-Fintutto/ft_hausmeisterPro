import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(false);
    const [showPasswordReset, setShowPasswordReset] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Bitte gib deine E-Mail-Adresse ein');
            return;
        }

        setLoading(true);
        try {
            if (isLogin) {
                // Login - Base44 kümmert sich um Redirect
                base44.auth.redirectToLogin(createPageUrl('HausmeisterDashboard'));
            } else {
                // Registrierung über Base44
                // Base44 hat keinen direkten Register-Endpunkt, nutze Login-Flow
                toast.info('Du wirst zum Login weitergeleitet...');
                base44.auth.redirectToLogin(createPageUrl('HausmeisterDashboard'));
            }
        } catch (error) {
            toast.error(error.message || 'Fehler bei der Authentifizierung');
            setLoading(false);
        }
    };

    const handleAuth = () => {
        // Einfach zum Base44 Login weiterleiten
        base44.auth.redirectToLogin(createPageUrl('HausmeisterDashboard'));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-2xl">T</span>
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">HausmeisterPro</CardTitle>
                    <CardDescription>
                        {isLogin ? 'Melde dich an' : 'Erstelle dein Konto'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Toggle */}
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button
                            type="button"
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                                !isLogin
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Neu hier?
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                                isLogin
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Schon dabei?
                        </button>
                    </div>

                    <Button 
                        onClick={handleAuth} 
                        className="w-full"
                        type="button"
                    >
                        <Lock className="w-4 h-4 mr-2" />
                        {isLogin ? 'Anmelden' : 'Registrieren'}
                    </Button>

                    <p className="text-xs text-gray-600 text-center mt-4">
                        Du wirst zur sicheren Base44-Anmeldung weitergeleitet
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}