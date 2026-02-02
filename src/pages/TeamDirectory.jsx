/**
 * Team Directory - Team-Mitglieder-Verzeichnis
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../components/hooks/useAccess';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { createPageUrl } from '../utils';
import { Link } from 'react-router-dom';
import {
  Users, Search, Mail, Phone, MapPin, Filter, Briefcase
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

export default function TeamDirectory() {
  const { org } = useAccess();
  const [search, setSearch] = useState('');
  const [seatTypeFilter, setSeatTypeFilter] = useState('all');

  // Hole alle aktiven Seats
  const { data: seats = [], isLoading } = useQuery({
    queryKey: ['activeSeats', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      return base44.entities.SeatAllocation.filter({
        org_id: org.id,
        status: 'active'
      }).catch(() => []);
    },
    enabled: !!org?.id
  });

  // Hole User-Daten für alle Seats
  const { data: users = [] } = useQuery({
    queryKey: ['directoryUsers', seats.map(s => s.user_id)],
    queryFn: async () => {
      const userIds = seats.map(s => s.user_id);
      if (userIds.length === 0) return [];
      
      const users = await Promise.all(
        userIds.map(id => base44.entities.User.get(id).catch(() => null))
      );
      return users.filter(u => u !== null);
    },
    enabled: seats.length > 0
  });

  // Kombiniere Seats und Users
  const teamMembers = seats.map(seat => {
    const user = users.find(u => u.id === seat.user_id);
    return { ...seat, user };
  }).filter(m => m.user);

  // Filter
  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = search === '' || 
      member.user.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      member.user.email?.toLowerCase().includes(search.toLowerCase()) ||
      member.user.position?.toLowerCase().includes(search.toLowerCase());
    
    const matchesSeatType = seatTypeFilter === 'all' || 
      member.seat_type === seatTypeFilter;

    return matchesSearch && matchesSeatType;
  });

  const seatTypeLabels = {
    hausmeister: { label: 'Hausmeister', color: 'bg-blue-100 text-blue-700' },
    team_member: { label: 'Team-Mitglied', color: 'bg-green-100 text-green-700' },
    customer_viewer: { label: 'Auftraggeber', color: 'bg-purple-100 text-purple-700' },
    admin: { label: 'Administrator', color: 'bg-red-100 text-red-700' },
    owner: { label: 'Eigentümer', color: 'bg-yellow-100 text-yellow-700' }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Wird geladen...</p>
      </div>
    );
  }

  return (
    <FeatureGate requiredTier="starter" featureName="Team-Verzeichnis">
      <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="h-8 w-8" />
          Team-Verzeichnis
        </h1>
        <p className="text-gray-600 mt-1">
          {filteredMembers.length} Mitglieder
        </p>
      </div>

      {/* Filter & Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Name, E-Mail oder Position suchen..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={seatTypeFilter} onValueChange={setSeatTypeFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Alle Rollen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Rollen</SelectItem>
                <SelectItem value="hausmeister">Hausmeister</SelectItem>
                <SelectItem value="team_member">Team-Mitglied</SelectItem>
                <SelectItem value="customer_viewer">Auftraggeber</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="owner">Eigentümer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Team Members Grid */}
      {filteredMembers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Keine Team-Mitglieder gefunden</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => {
            const seatInfo = seatTypeLabels[member.seat_type] || {
              label: member.seat_type,
              color: 'bg-gray-100 text-gray-700'
            };

            return (
              <Card key={member.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                        {member.user.full_name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {member.user.full_name}
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          {member.user.position || 'Mitglied'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Badge className={`mt-2 ${seatInfo.color}`}>
                    {seatInfo.label}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-2">
                  {member.user.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <a 
                        href={`mailto:${member.user.email}`}
                        className="text-blue-600 hover:underline truncate"
                      >
                        {member.user.email}
                      </a>
                    </div>
                  )}
                  {member.user.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <a 
                        href={`tel:${member.user.phone}`}
                        className="text-gray-700 hover:text-gray-900"
                      >
                        {member.user.phone}
                      </a>
                    </div>
                  )}
                  {member.user.skills && member.user.skills.length > 0 && (
                    <div className="pt-2">
                      <div className="flex flex-wrap gap-1">
                        {member.user.skills.slice(0, 3).map((skill, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {member.user.skills.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{member.user.skills.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                  <Link 
                    to={`${createPageUrl('TeamMemberProfile')}?userId=${member.user.id}`}
                    className="block"
                  >
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      Profil ansehen
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      </div>
    </FeatureGate>
  );
}