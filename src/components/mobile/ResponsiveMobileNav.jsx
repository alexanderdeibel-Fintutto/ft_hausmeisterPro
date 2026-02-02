import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Mobile-responsive Navigation mit Hamburger-Menu
 */
export default function ResponsiveMobileNav({ 
  items = [],
  title = 'App',
  rightAction = null
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between h-16">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            {title}
          </h1>

          <div className="flex items-center gap-2">
            {rightAction && (
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                {rightAction.icon && <rightAction.icon className="w-6 h-6" />}
              </button>
            )}

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              {isOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="fixed inset-0 top-16 z-30 bg-white dark:bg-gray-900 shadow-lg">
          <nav className="flex flex-col divide-y divide-gray-200 dark:divide-gray-800">
            {items.map((item) => (
              <Link
                key={item.id}
                to={createPageUrl(item.page)}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'px-4 py-3 flex items-center gap-3 min-h-[44px]',
                  'active:bg-blue-50 dark:active:bg-blue-900/20',
                  'transition-colors'
                )}
              >
                {item.icon && <item.icon className="w-5 h-5 flex-shrink-0" />}
                <span className="text-base font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}