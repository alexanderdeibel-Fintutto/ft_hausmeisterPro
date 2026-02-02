import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Share2, Users } from 'lucide-react';

export default function DocumentShareIndicator({ documentId }) {
  const [shareCount, setShareCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShareCount();
  }, [documentId]);

  const loadShareCount = async () => {
    try {
      const shares = await base44.asServiceRole.entities.DocumentShare.filter({
        document_id: documentId,
        status: 'active'
      });
      setShareCount(shares.length);
    } catch (error) {
      console.error('Load share count error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || shareCount === 0) return null;

  return (
    <Badge className="bg-blue-100 text-blue-800 flex items-center gap-1">
      <Share2 className="w-3 h-3" />
      <span className="text-xs">{shareCount}</span>
    </Badge>
  );
}