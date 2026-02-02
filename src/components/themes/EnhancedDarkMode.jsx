import React, { useState, useEffect } from 'react';
import { Moon, Sun, Sunset, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function EnhancedDarkMode() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'auto';
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const applyTheme = (selectedTheme) => {
    localStorage.setItem('theme', selectedTheme);
    const root = document.documentElement;

    if (selectedTheme === 'auto') {
      const hour = new Date().getHours();
      const isDark = hour < 6 || hour >= 18;
      root.classList.toggle('dark', isDark);
    } else if (selectedTheme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.classList.toggle('dark', selectedTheme === 'dark');
    }
  };

  const themes = [
    { value: 'light', label: 'Hell', icon: Sun, desc: 'Immer hell' },
    { value: 'dark', label: 'Dunkel', icon: Moon, desc: 'Immer dunkel' },
    { value: 'auto', label: 'Auto', icon: Sunset, desc: 'Tageszeit' },
    { value: 'system', label: 'System', icon: Monitor, desc: 'Geräteeinstellung' }
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {themes.map(({ value, label, icon: Icon, desc }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${
            theme === value
              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30'
              : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300'
          }`}
        >
          <Icon className={`w-6 h-6 mb-2 ${theme === value ? 'text-indigo-600' : 'text-gray-600'}`} />
          <span className="font-semibold text-sm">{label}</span>
          <span className="text-xs text-gray-500 dark:text-gray-400">{desc}</span>
        </button>
      ))}
    </div>
  );
}