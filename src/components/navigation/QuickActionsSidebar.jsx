import React, { useState } from 'react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import {
  Plus,
  FileText,
  Users,
  Home,
  Clock,
  DollarSign,
  Settings,
  HelpCircle,
  X,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const QUICK_ACTIONS = [
  { label: '+ Rechnung', icon: FileText, href: 'CreateInvoice', color: 'bg-blue-500' },
  { label: '+ Mieter', icon: Users, href: 'TeamManagement', color: 'bg-green-500' },
  { label: '+ Gebäude', icon: Home, href: 'Buildings', color: 'bg-purple-500' },
  { label: '⏱️ Zeit', icon: Clock, href: 'TimeTracking', color: 'bg-orange-500' },
  { label: '💰 Zahlung', icon: DollarSign, href: 'Payments', color: 'bg-emerald-500' },
];

export default function QuickActionsSidebar() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {/* Floating FAB Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`fixed right-4 bottom-20 z-40 w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all transform ${
          isExpanded ? 'scale-110' : 'scale-100 hover:scale-110'
        } ${isExpanded ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'} text-white flex items-center justify-center`}
      >
        {isExpanded ? (
          <X className="w-6 h-6" />
        ) : (
          <Plus className="w-6 h-6" />
        )}
      </button>

      {/* Expanded Menu */}
      {isExpanded && (
        <div className="fixed right-4 bottom-32 z-40 space-y-2 animate-in fade-in slide-in-from-bottom-2">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} to={createPageUrl(action.href)}>
                <button
                  className={`${action.color} text-white px-4 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center gap-2 w-full whitespace-nowrap font-medium text-sm`}
                  onClick={() => setIsExpanded(false)}
                >
                  <Icon className="w-4 h-4" />
                  {action.label}
                </button>
              </Link>
            );
          })}
        </div>
      )}

      {/* Overlay */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </>
  );
}