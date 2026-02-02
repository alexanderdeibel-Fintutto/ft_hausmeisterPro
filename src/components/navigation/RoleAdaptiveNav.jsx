import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Home, CheckSquare, Clock, TrendingUp, Users, Zap, 
  HelpCircle, Menu, X, Plus, Search, Bell, Settings, MessageCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NotificationBell } from '../messaging/NotificationBell';

export default function RoleAdaptiveNav({ userRole = 'staff' }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Role-spezifische Navigation
  const navItems = {
    simple: [
      { icon: Home, label: 'Dashboard', path: 'HausmeisterProDashboard' },
      { icon: CheckSquare, label: 'Zähler', path: 'HausmeisterMeterReading', highlight: true },
      { icon: Plus, label: 'Neue Ablesung', path: 'CaptureMeter', action: true }
    ],
    staff: [
      { icon: Home, label: 'Dashboard', path: 'HausmeisterProDashboard' },
      { icon: CheckSquare, label: 'Meine Aufgaben', path: 'Tasks' },
      { icon: MessageCircle, label: 'Nachrichten', path: 'Messages' },
      { icon: Clock, label: 'Zeit', path: 'TimeTracking' },
      { icon: Plus, label: 'Neue Aufgabe', path: 'NewTask', action: true }
    ],
    manager: [
      { icon: Home, label: 'Dashboard', path: 'HausmeisterProDashboard' },
      { icon: CheckSquare, label: 'Aufgaben', path: 'HausmeisterTaskManager' },
      { icon: MessageCircle, label: 'Nachrichten', path: 'Messages' },
      { icon: Users, label: 'Team', path: 'HausmeisterTeamManagement' },
      { icon: TrendingUp, label: 'Berichte', path: 'HausmeisterReporting' },
      { icon: Plus, label: 'Neue Aufgabe', path: 'NewTask', action: true }
    ],
    owner: [
      { icon: Home, label: 'Dashboard', path: 'HausmeisterProDashboard' },
      { icon: CheckSquare, label: 'Alle Aufgaben', path: 'HausmeisterTaskManager' },
      { icon: MessageCircle, label: 'Nachrichten', path: 'Messages' },
      { icon: Users, label: 'Team & Gebäude', path: 'HausmeisterTeamManagement' },
      { icon: TrendingUp, label: 'Analysen', path: 'HausmeisterReporting' },
      { icon: Zap, label: 'Automatisierung', path: 'Automation' },
      { icon: Plus, label: 'Neue Aufgabe', path: 'NewTask', action: true }
    ]
  };

  const items = navItems[userRole] || navItems.staff;

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to={createPageUrl('HausmeisterProDashboard')} className="font-bold text-indigo-600 flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 text-white flex items-center justify-center rounded-lg font-bold">H</div>
            <span className="hidden sm:inline">HausmeisterPro</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                    item.action
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${item.highlight ? 'ring-2 ring-yellow-400' : ''}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Search className="w-5 h-5" />
            </button>
            <NotificationBell />
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Mobile Menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                    item.action
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}