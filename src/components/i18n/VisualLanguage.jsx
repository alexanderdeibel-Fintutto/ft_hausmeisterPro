import React from 'react';

// Visual Icons für internationale Verständlichkeit (ohne Text-Abhängigkeit)
export const VisualIcons = {
  // Basis-Aktionen
  add: '➕',
  edit: '✏️',
  delete: '🗑️',
  save: '💾',
  cancel: '❌',
  
  // Task-Status
  open: '🔴',
  inProgress: '🟡',
  completed: '🟢',
  waiting: '⏸️',
  cancelled: '❌',
  
  // Meter-Typen
  water: '💧',
  electricity: '⚡',
  gas: '🔥',
  heating: '🌡️',
  
  // Priority
  low: '🟢',
  normal: '🟡',
  high: '🔴',
  urgent: '🚨',
  
  // Zeit
  today: '📅',
  week: '📆',
  month: '📊',
  year: '📈',
  
  // Team
  team: '👥',
  user: '👤',
  manager: '👔',
  owner: '🔑',
  
  // Allgemein
  home: '🏠',
  settings: '⚙️',
  help: '❓',
  notification: '🔔',
  search: '🔍',
  menu: '≡',
  loading: '⏳',
  success: '✅',
  error: '⚠️',
  warning: '⚡',
};

// Language-agnostische UI-Komponente
export default function VisualLanguageSwitch({ currentLanguage = 'de', onChange }) {
  const languages = [
    { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
    { code: 'en', flag: '🇬🇧', name: 'English' },
    { code: 'es', flag: '🇪🇸', name: 'Español' },
    { code: 'fr', flag: '🇫🇷', name: 'Français' },
    { code: 'it', flag: '🇮🇹', name: 'Italiano' },
    { code: 'pl', flag: '🇵🇱', name: 'Polski' },
  ];

  return (
    <div className="flex gap-2 p-2">
      {languages.map(lang => (
        <button
          key={lang.code}
          onClick={() => onChange?.(lang.code)}
          className={`flex flex-col items-center px-3 py-2 rounded-lg transition-all ${
            currentLanguage === lang.code
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          title={lang.name}
        >
          <span className="text-2xl">{lang.flag}</span>
          <span className="text-xs font-medium">{lang.code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}