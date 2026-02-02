/**
 * Universal-Einladungs-Dialog
 * Kann für Team UND Kunden verwendet werden
 */

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Mail, Key, Link as LinkIcon, Copy, Check, Loader2,
  Users, Building2, Eye
} from 'lucide-react';
import { inviteTeamMember, inviteCustomer } from '../services/invitations';
import { toast } from 'sonner';

export function InviteDialog({
  open,
  onOpenChange,
  inviteType = 'team',
  buildings = [],
  onSuccess
}) {
  const [activeTab, setActiveTab] = useState('email');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // Form States
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('employee');
  const [selectedBuildings, setSelectedBuildings] = useState([]);
  const [message, setMessage] = useState('');
  const [generatedCode, setGeneratedCode] = useState(null);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [copied, setCopied] = useState(false);

  const isTeam = inviteType === 'team';
  const title = isTeam ? 'Team-Mitglied einladen' : 'Auftraggeber einladen';
  const icon = isTeam ? Users : Eye;

  const handleReset = () => {
    setEmail('');
    setName('');
    setRole('employee');
    setSelectedBuildings([]);
    setMessage('');
    setError(null);
    setSuccess(null);
    setGeneratedCode(null);
    setGeneratedLink(null);
    setCopied(false);
  };

  const handleOpenChange = (isOpen) => {
    if (!isOpen) handleReset();
    onOpenChange(isOpen);
  };

  const handleInvite = async (type) => {
    if (type === 'email' && (!email || !email.includes('@'))) {
      setError('Bitte gültige E-Mail eingeben');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const inviteFunc = isTeam ? inviteTeamMember : inviteCustomer;
      const result = await inviteFunc({
        type,
        email: type === 'email' ? email.trim() : undefined,
        name: name.trim() || undefined,
        role: isTeam ? role : undefined,
        buildings: selectedBuildings.length > 0 ? selectedBuildings : undefined,
        personalMessage: message.trim() || undefined
      });

      if (result.success) {
        if (type === 'code') {
          setGeneratedCode(result.invitation?.code || result.code);
        } else if (type === 'link') {
          setGeneratedLink(result.invitation?.url || result.url);
        }
        setSuccess({ type, message: getSuccessMessage(type) });
        toast.success(getSuccessMessage(type));
        onSuccess?.(result);
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSuccessMessage = (type) => {
    switch (type) {
      case 'email': return `Einladung an ${email} gesendet!`;
      case 'code': return 'Einladungscode generiert!';
      case 'link': return 'Einladungslink generiert!';
      default: return 'Erfolgreich!';
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isTeam ? (
              <Users className="h-5 w-5 text-blue-600" />
            ) : (
              <Eye className="h-5 w-5 text-green-600" />
            )}
            {title}
          </DialogTitle>
        </DialogHeader>

        {success && (
          <Alert className="bg-green-50 border-green-200">
            <Check className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              {success.message}
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert className="bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="email"><Mail className="h-4 w-4 mr-1" />E-Mail</TabsTrigger>
            <TabsTrigger value="code"><Key className="h-4 w-4 mr-1" />Code</TabsTrigger>
            <TabsTrigger value="link"><LinkIcon className="h-4 w-4 mr-1" />Link</TabsTrigger>
          </TabsList>

          {/* E-Mail Tab */}
          <TabsContent value="email" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>E-Mail-Adresse</Label>
              <Input
                type="email"
                placeholder={isTeam ? "kollege@firma.de" : "vermieter@example.com"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading || success?.type === 'email'}
              />
            </div>

            {!isTeam && (
              <div className="space-y-2">
                <Label>Name (optional)</Label>
                <Input
                  placeholder="Max Mustermann"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </div>
            )}

            {isTeam && (
              <div className="space-y-2">
                <Label>Rolle</Label>
                <Select value={role} onValueChange={setRole} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin (volle Rechte)</SelectItem>
                    <SelectItem value="employee">Mitarbeiter</SelectItem>
                    <SelectItem value="trainee">Azubi/Praktikant</SelectItem>
                    <SelectItem value="partner">Partner-Firma</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {buildings.length > 0 && (
              <div className="space-y-2">
                <Label>Objekte zuweisen</Label>
                <div className="border rounded-lg p-3 max-h-32 overflow-y-auto space-y-2">
                  {buildings.map((building) => (
                    <label key={building.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedBuildings.includes(building.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedBuildings([...selectedBuildings, building.id]);
                          } else {
                            setSelectedBuildings(selectedBuildings.filter(id => id !== building.id));
                          }
                        }}
                        className="rounded"
                      />
                      <Building2 className="h-4 w-4 text-gray-400" />
                      {building.name || building.street}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  {selectedBuildings.length === 0 
                    ? 'Alle Objekte werden zugänglich sein' 
                    : `${selectedBuildings.length} Objekt(e) ausgewählt`}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label>Persönliche Nachricht (optional)</Label>
              <Textarea
                placeholder={isTeam 
                  ? "Hallo, ich lade dich zu unserem Team ein..."
                  : "Guten Tag, ich lade Sie ein, meine Arbeit an Ihren Objekten zu verfolgen..."
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                disabled={loading}
              />
            </div>

            <Button
              onClick={() => handleInvite('email')}
              disabled={loading || !email || success?.type === 'email'}
              className="w-full"
            >
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Wird gesendet...</>
              ) : success?.type === 'email' ? (
                <><Check className="mr-2 h-4 w-4" />Gesendet!</>
              ) : (
                <><Mail className="mr-2 h-4 w-4" />Einladung senden</>
              )}
            </Button>
          </TabsContent>

          {/* Code Tab */}
          <TabsContent value="code" className="space-y-4 mt-4">
            <p className="text-sm text-gray-600">
              {isTeam 
                ? "Generiere einen Code, den dein Kollege bei der Registrierung eingeben kann."
                : "Generiere einen Code für Ihren Auftraggeber."}
            </p>

            {generatedCode ? (
              <div className="space-y-3">
                <div className="bg-gray-100 p-4 rounded-lg text-center">
                  <p className="text-xs text-gray-500 mb-1">Einladungscode:</p>
                  <p className="text-2xl font-mono font-bold tracking-wider">{generatedCode}</p>
                </div>
                <Button variant="outline" onClick={() => handleCopy(generatedCode)} className="w-full">
                  {copied ? <><Check className="mr-2 h-4 w-4" />Kopiert!</> : <><Copy className="mr-2 h-4 w-4" />Code kopieren</>}
                </Button>
              </div>
            ) : (
              <Button onClick={() => handleInvite('code')} disabled={loading} className="w-full">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Key className="mr-2 h-4 w-4" />}
                Code generieren
              </Button>
            )}
          </TabsContent>

          {/* Link Tab */}
          <TabsContent value="link" className="space-y-4 mt-4">
            <p className="text-sm text-gray-600">
              Generiere einen Link zum Teilen per WhatsApp, SMS oder Messenger.
            </p>

            {generatedLink ? (
              <div className="space-y-3">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Einladungslink:</p>
                  <p className="text-sm font-mono break-all text-blue-600">{generatedLink}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => handleCopy(generatedLink)} className="flex-1">
                    {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                    {copied ? 'Kopiert!' : 'Kopieren'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(generatedLink)}`, '_blank')}
                    className="flex-1"
                  >
                    WhatsApp
                  </Button>
                </div>
              </div>
            ) : (
              <Button onClick={() => handleInvite('link')} disabled={loading} className="w-full">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LinkIcon className="mr-2 h-4 w-4" />}
                Link generieren
              </Button>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="ghost" onClick={() => handleOpenChange(false)}>
            {success ? 'Schließen' : 'Abbrechen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default InviteDialog;