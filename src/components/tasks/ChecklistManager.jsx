import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Check, Plus, X } from 'lucide-react';

export default function ChecklistManager({ items = [], onUpdate }) {
  const [newItem, setNewItem] = useState('');

  const addItem = () => {
    if (!newItem.trim()) return;

    const item = {
      id: Date.now().toString(),
      title: newItem,
      completed: false,
      order: items.length
    };

    onUpdate([...items, item]);
    setNewItem('');
  };

  const toggleItem = (id) => {
    const updated = items.map(item =>
      item.id === id
        ? {
            ...item,
            completed: !item.completed,
            completed_at: !item.completed ? new Date().toISOString() : null,
            completed_by: !item.completed ? 'current_user' : null
          }
        : item
    );
    onUpdate(updated);
  };

  const removeItem = (id) => {
    onUpdate(items.filter(item => item.id !== id));
  };

  const completedCount = items.filter(i => i.completed).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Card className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold flex items-center gap-2 mb-3">
          <Check className="w-4 h-4" />
          Checkliste
        </h3>

        {totalCount > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600">{completedCount} von {totalCount}</span>
              <span className="font-semibold text-blue-600">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="space-y-2 mb-4">
          {items.map(item => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
            >
              <Checkbox
                checked={item.completed}
                onCheckedChange={() => toggleItem(item.id)}
              />
              <span
                className={`flex-1 text-sm ${
                  item.completed
                    ? 'line-through text-gray-400'
                    : 'text-gray-800'
                }`}
              >
                {item.title}
              </span>
              <Button
                onClick={() => removeItem(item.id)}
                variant="ghost"
                size="sm"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
            placeholder="Neues Checklist-Item..."
            className="flex-1 px-3 py-2 border rounded-lg text-sm"
          />
          <Button onClick={addItem} size="sm" className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}