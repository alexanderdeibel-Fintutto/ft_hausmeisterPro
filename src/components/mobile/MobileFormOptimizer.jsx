import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Mobile-optimiertes Formularfeld mit großeren Touch-Zielen
 */
export function MobileFormField({ 
  label, 
  value, 
  onChange, 
  type = 'text',
  placeholder = '',
  hint = null,
  required = false,
  error = null
}) {
  return (
    <div className="mb-6">
      <label className="block text-base font-semibold text-gray-900 dark:text-white mb-2">
        {label}
        {required && <span className="text-red-600">*</span>}
      </label>
      
      <Input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(
          'text-base px-4 py-3 h-12 rounded-lg',
          error && 'border-red-500 focus:ring-red-500'
        )}
      />
      
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
      {hint && <p className="text-sm text-gray-500 mt-2">{hint}</p>}
    </div>
  );
}

/**
 * Mobile-optimiertes Select mit großeren Optionen
 */
export function MobileSelect({ 
  label, 
  value, 
  onChange, 
  options = [],
  placeholder = 'Wählen...'
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mb-6">
      <label className="block text-base font-semibold text-gray-900 mb-2">
        {label}
      </label>
      
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full text-left px-4 py-3 h-12 bg-white border border-gray-300 rounded-lg flex items-center justify-between text-base"
        >
          <span>{value || placeholder}</span>
          <ChevronDown className="w-5 h-5 text-gray-400" />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full text-left px-4 py-3 min-h-[44px] border-b border-gray-100 last:border-0',
                  'active:bg-blue-50 transition-colors',
                  value === opt.value && 'bg-blue-50 font-semibold'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Mobile-optimierter Button
 */
export function MobileButton({ 
  children, 
  onClick = null, 
  variant = 'primary',
  fullWidth = true,
  loading = false
}) {
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900',
    destructive: 'bg-red-600 hover:bg-red-700 text-white'
  };

  return (
    <Button
      onClick={onClick}
      disabled={loading}
      className={cn(
        'h-12 text-base font-semibold rounded-lg transition-all',
        'active:scale-95 active:shadow-sm',
        fullWidth && 'w-full',
        variants[variant]
      )}
    >
      {loading ? 'Wird gespeichert...' : children}
    </Button>
  );
}

/**
 * Mobile-Form Wrapper
 */
export function MobileForm({ 
  title = null, 
  onSubmit = null, 
  children,
  submitLabel = 'Speichern',
  cancelLabel = 'Abbrechen',
  onCancel = null
}) {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        {title && <h1 className="text-2xl font-bold mb-6 text-gray-900">{title}</h1>}
        
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          
          <div className="flex gap-3 mt-8">
            {onCancel && (
              <MobileButton variant="secondary" onClick={onCancel} fullWidth>
                {cancelLabel}
              </MobileButton>
            )}
            <MobileButton variant="primary" fullWidth>
              {submitLabel}
            </MobileButton>
          </div>
        </form>
      </div>
    </div>
  );
}