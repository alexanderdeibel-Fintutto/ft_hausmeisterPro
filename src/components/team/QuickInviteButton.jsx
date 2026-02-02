/**
 * Quick-Invite Button für schnelle Team/Kunden-Einladungen
 */

import { useState } from 'react';
import { UserPlus, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAccess } from '../hooks/useAccess';

export default function QuickInviteButton({ onTeamInvite, onCustomerInvite }) {
  const { canInviteTeam, canInviteCustomers } = useAccess();

  const hasOptions = canInviteTeam || canInviteCustomers;

  if (!hasOptions) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>
          <UserPlus className="h-5 w-5 mr-2" />
          Einladen
          <ChevronDown className="h-4 w-4 ml-2" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canInviteTeam && (
          <DropdownMenuItem onClick={onTeamInvite}>
            👥 Team-Mitglied einladen
          </DropdownMenuItem>
        )}
        {canInviteCustomers && (
          <DropdownMenuItem onClick={onCustomerInvite}>
            👁️ Auftraggeber einladen
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}