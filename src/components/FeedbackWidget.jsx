import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { MessageCircle, Star, X } from 'lucide-react';
import { toast } from 'sonner';

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [type, setType] = useState('general_feedback');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Bitte eine Nachricht eingeben');
      return;
    }

    setSubmitting(true);
    try {
      const user = await base44.auth.me();
      
      await base44.entities.Feedback.create({
        user_id: user.id,
        rating,
        type,
        message,
        subject: `${type}: ${message.substring(0, 50)}`
      });

      toast.success('Danke für dein Feedback!');
      setMessage('');
      setRating(5);
      setType('general_feedback');
      setIsOpen(false);
    } catch (err) {
      toast.error('Fehler beim Senden');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all z-40"
        title="Feedback geben"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Feedback</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Type Selection */}
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          disabled={submitting}
        >
          <option value="general_feedback">Allgemeines Feedback</option>
          <option value="bug">Bug-Report</option>
          <option value="feature_request">Feature-Anfrage</option>
          <option value="improvement">Verbesserung</option>
        </select>

        {/* Rating */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Bewertung</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRating(r)}
                className="transition-colors"
                disabled={submitting}
              >
                <Star
                  className={`w-6 h-6 ${
                    r <= rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Message */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Dein Feedback..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
          rows={4}
          disabled={submitting}
        />

        {/* Buttons */}
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={submitting}
            className="flex-1"
          >
            {submitting ? 'Wird gesendet...' : 'Senden'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={submitting}
            className="flex-1"
          >
            Abbrechen
          </Button>
        </div>
      </form>
    </div>
  );
}