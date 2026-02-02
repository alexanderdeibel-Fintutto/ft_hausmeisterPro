/**
 * Team Onboarding - Onboarding für neue Team-Mitglieder
 */

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import useAuth from '../components/useAuth';
import { createPageUrl } from '../utils';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, Building2, User, Briefcase, ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

export default function TeamOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    phone: '',
    position: '',
    skills: '',
    bio: ''
  });

  const completeMutation = useMutation({
    mutationFn: async (data) => {
      // Update User-Profil
      await base44.auth.updateMe({
        phone: data.phone,
        position: data.position,
        skills: data.skills ? data.skills.split(',').map(s => s.trim()) : [],
        bio: data.bio,
        onboarding_completed: true
      });
    },
    onSuccess: () => {
      toast.success('Willkommen im Team! 🎉');
      navigate(createPageUrl('Dashboard'));
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      completeMutation.mutate(formData);
    }
  };

  const progress = (step / 3) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              Willkommen im Team! 👋
            </h1>
            <p className="text-gray-600 mt-2">
              Lass uns dein Profil vervollständigen
            </p>
          </CardTitle>
          <Progress value={progress} className="mt-4" />
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Kontaktdaten */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Kontaktdaten</h2>
                  <p className="text-sm text-gray-600">
                    Damit dich dein Team erreichen kann
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Name
                </label>
                <Input value={user?.full_name || ''} disabled />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  E-Mail
                </label>
                <Input value={user?.email || ''} disabled />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Telefonnummer (optional)
                </label>
                <Input
                  placeholder="+49 123 456789"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          {/* Step 2: Position & Skills */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Rolle & Fähigkeiten</h2>
                  <p className="text-sm text-gray-600">
                    Was ist deine Rolle im Team?
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Position
                </label>
                <Input
                  placeholder="z.B. Hausmeister, Techniker, Verwalter"
                  value={formData.position}
                  onChange={(e) =>
                    setFormData({ ...formData, position: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Fähigkeiten / Qualifikationen (kommagetrennt)
                </label>
                <Input
                  placeholder="z.B. Elektrik, Sanitär, Gartenpflege"
                  value={formData.skills}
                  onChange={(e) =>
                    setFormData({ ...formData, skills: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          {/* Step 3: Bio */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Über dich</h2>
                  <p className="text-sm text-gray-600">
                    Ein paar Worte zu dir (optional)
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Kurze Beschreibung
                </label>
                <Textarea
                  placeholder="z.B. 10 Jahre Erfahrung in der Gebäudeverwaltung..."
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  className="h-32"
                />
              </div>

              <div className="bg-blue-50 rounded-lg p-4 flex gap-3">
                <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <p className="text-sm text-blue-800">
                  Fast geschafft! Nach dem Abschluss kannst du direkt
                  loslegen und mit deinem Team zusammenarbeiten.
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-2 pt-4">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                disabled={completeMutation.isPending}
              >
                Zurück
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={completeMutation.isPending}
              className="flex-1 gap-2"
            >
              {step === 3 ? 'Fertigstellen' : 'Weiter'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}