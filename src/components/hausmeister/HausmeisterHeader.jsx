import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Building2, ChevronDown, Crown } from 'lucide-react';
import { useOrg } from '../contexts/OrgContext';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { createPageUrl } from '../../utils';

export default function HausmeisterHeader() {
    const { selectedOrg, organizations, selectOrg } = useOrg();
    const [notificationCount] = useState(0); // TODO: Load from backend

    return (
        <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
            <div className="flex items-center justify-between h-16 px-4">
                {/* Logo */}
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg font-bold text-gray-900">
                        HausmeisterPro
                    </span>
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-3">
                    {/* Upgrade Link */}
                    <Link 
                        to={createPageUrl('Pricing')}
                        className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    >
                        <Crown className="w-4 h-4" />
                        <span>Upgrade</span>
                    </Link>

                    {/* Notification Bell */}
                    <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <Bell className="w-5 h-5" />
                        {notificationCount > 0 && (
                            <Badge 
                                className="absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center text-xs bg-red-600"
                            >
                                {notificationCount}
                            </Badge>
                        )}
                    </button>

                    {/* Organization Filter */}
                    {organizations.length > 1 && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                                    <Building2 className="w-4 h-4" />
                                    <span className="hidden sm:inline max-w-[150px] truncate">
                                        {selectedOrg?.name || 'Auftraggeber'}
                                    </span>
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-64">
                                {organizations.map((org) => (
                                    <DropdownMenuItem
                                        key={org.id}
                                        onClick={() => selectOrg(org.id)}
                                        className={selectedOrg?.id === org.id ? 'bg-emerald-50' : ''}
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-medium">{org.name}</span>
                                            {org.city && (
                                                <span className="text-xs text-gray-500">{org.city}</span>
                                            )}
                                        </div>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>
        </header>
    );
}