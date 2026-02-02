import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard, Building2, AlertCircle } from 'lucide-react';

export default function PaymentMethodSelector({ onSelect, selected = null }) {
  const [selectedMethod, setSelectedMethod] = useState(selected);

  const methods = [
    {
      id: 'card',
      label: 'Kreditkarte',
      icon: CreditCard,
      description: 'Visa, Mastercard, American Express',
      note: 'Sofortige Verarbeitung'
    },
    {
      id: 'sepa',
      label: 'SEPA-Lastschrift',
      icon: Building2,
      description: 'Lastschrift von Ihrem Bankkonto',
      note: '2-5 Geschäftstage'
    }
  ];

  const handleSelect = (methodId) => {
    setSelectedMethod(methodId);
    onSelect?.(methodId);
  };

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Zahlungsmethode</h3>
      
      <div className="grid gap-3">
        {methods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          
          return (
            <Card
              key={method.id}
              className={`cursor-pointer transition ${
                isSelected 
                  ? 'ring-2 ring-pink-600 bg-pink-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleSelect(method.id)}
            >
              <CardContent className="p-4 flex items-start gap-4">
                <input
                  type="radio"
                  id={method.id}
                  name="payment-method"
                  checked={isSelected}
                  onChange={() => handleSelect(method.id)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-gray-600" />
                    <label htmlFor={method.id} className="font-medium cursor-pointer">
                      {method.label}
                    </label>
                  </div>
                  <p className="text-sm text-gray-600">{method.description}</p>
                  <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                    <AlertCircle className="w-3 h-3" />
                    {method.note}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}