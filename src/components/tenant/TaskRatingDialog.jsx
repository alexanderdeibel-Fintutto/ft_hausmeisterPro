import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Send, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskRatingDialog({ task, onClose, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitRating = async () => {
    try {
      setSubmitting(true);

      const { error } = await supabase.from('task_ratings').insert({
        task_id: task.id,
        rating: rating,
        comment: comment.trim() || null,
        created_at: new Date().toISOString()
      });

      if (error) throw error;

      // Update task to mark as rated
      await supabase
        .from('tasks')
        .update({ rated: true })
        .eq('id', task.id);

      toast.success('Danke für Ihr Feedback!');
      onSuccess?.();
      onClose?.();
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white p-6 space-y-4">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-gray-900">Aufgabe bewerten</h2>
          <p className="text-sm text-gray-600 mt-1">
            Wie zufrieden waren Sie mit der Arbeit des Hausmeisters?
          </p>
        </div>

        {/* Task Info */}
        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
          <p className="font-medium text-gray-900 text-sm">{task.title}</p>
          <p className="text-xs text-gray-600 mt-1">
            Abgeschlossen: {new Date(task.completed_at).toLocaleDateString('de-DE')}
          </p>
        </div>

        {/* Rating Stars */}
        <div className="text-center">
          <div className="flex justify-center gap-2 mb-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`w-10 h-10 ${
                    star <= (hoveredRating || rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="text-sm text-gray-600">
            {rating === 0 && 'Klicken Sie auf einen Stern'}
            {rating === 1 && '😞 Sehr unzufrieden'}
            {rating === 2 && '😕 Unzufrieden'}
            {rating === 3 && '😐 Neutral'}
            {rating === 4 && '😊 Zufrieden'}
            {rating === 5 && '😍 Sehr zufrieden'}
          </div>
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            <MessageSquare className="w-4 h-4 inline mr-1" />
            Kommentar (optional)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Teilen Sie Ihre Gedanken zur Arbeit..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
            rows="3"
          />
        </div>

        {/* Info */}
        <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
          <p>
            💡 Ihr Feedback hilft dem Hausmeister, seinen Service zu verbessern und es hilft
            anderen Mietern, die beste Unterstützung zu erhalten.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={onClose}
            variant="outline"
            disabled={submitting}
            className="flex-1"
          >
            Abbrechen
          </Button>
          <Button
            onClick={handleSubmitRating}
            disabled={submitting || rating === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4 mr-2" />
            {submitting ? 'Wird gesendet...' : 'Bewertung senden'}
          </Button>
        </div>
      </Card>
    </div>
  );
}