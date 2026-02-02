import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ClipboardList, Plus, Clock, User, MessageCircle } from 'lucide-react';
import { createPageUrl } from '../../utils';

export default function BottomNav() {
    const location = useLocation();

    const navItems = [
        { 
            path: createPageUrl('HausmeisterDashboard'), 
            icon: Home, 
            label: 'Home' 
        },
        { 
            path: createPageUrl('Tasks'), 
            icon: ClipboardList, 
            label: 'Aufgaben' 
        },
        { 
            path: createPageUrl('Capture'), 
            icon: Plus, 
            label: 'Erfassen',
            isCenter: true 
        },
        { 
            path: createPageUrl('Messages'), 
            icon: MessageCircle, 
            label: 'Chat' 
        },
        { 
            path: createPageUrl('Settings'), 
            icon: User, 
            label: 'Profil' 
        }
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <div className="flex items-center justify-around h-16 max-w-screen-xl mx-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    
                    if (item.isCenter) {
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className="flex flex-col items-center justify-center"
                            >
                                <div className="flex items-center justify-center w-14 h-14 -mt-6 bg-emerald-600 hover:bg-emerald-700 rounded-full shadow-lg transition-colors">
                                    <Icon className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-xs text-emerald-600 font-medium mt-1">
                                    {item.label}
                                </span>
                            </Link>
                        );
                    }

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className="flex flex-col items-center justify-center flex-1 h-full transition-colors"
                        >
                            <Icon 
                                className={`w-6 h-6 mb-1 ${
                                    isActive ? 'text-emerald-500' : 'text-gray-400'
                                }`} 
                            />
                            <span 
                                className={`text-xs ${
                                    isActive ? 'text-emerald-500 font-medium' : 'text-gray-500'
                                }`}
                            >
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}