/**
 * Team Skills Matrix - Übersicht über Team-Fähigkeiten
 */

import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import { Award, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function TeamSkillsMatrix() {
  const { org } = useAccess();

  // Hole aktive Seats
  const { data: activeSeats = [] } = useQuery({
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

  // Hole User-Daten
  const { data: users = [] } = useQuery({
    queryKey: ['teamUsers', activeSeats.map(s => s.user_id)],
    queryFn: async () => {
      const userIds = activeSeats.map(s => s.user_id);
      if (userIds.length === 0) return [];
      
      const users = await Promise.all(
        userIds.map(id => base44.entities.User.get(id).catch(() => null))
      );
      return users.filter(u => u !== null);
    },
    enabled: activeSeats.length > 0
  });

  // Sammle alle Skills
  const allSkills = {};
  users.forEach(user => {
    if (user.skills && Array.isArray(user.skills)) {
      user.skills.forEach(skill => {
        if (!allSkills[skill]) {
          allSkills[skill] = { count: 0, users: [] };
        }
        allSkills[skill].count++;
        allSkills[skill].users.push(user.full_name);
      });
    }
  });

  const topSkills = Object.entries(allSkills)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8);

  if (topSkills.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5" />
          Team-Fähigkeiten
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {topSkills.map(([skill, data]) => (
            <div key={skill} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{skill}</Badge>
                <span className="text-xs text-gray-500">
                  {data.count} {data.count === 1 ? 'Person' : 'Personen'}
                </span>
              </div>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      i < (data.count / users.length) * 5
                        ? 'bg-blue-500'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}