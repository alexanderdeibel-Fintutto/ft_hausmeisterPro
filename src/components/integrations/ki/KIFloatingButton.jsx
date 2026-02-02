import React, { useState } from 'react';
import useSubscriptionTier from '../../hooks/useSubscriptionTier';
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import KIChat from './KIChat';
import { useSubscription } from '../stripe';

export default function KIFloatingButton({ context = {} }) {
    const [isOpen, setIsOpen] = useState(false);
    const { hasFeature } = useSubscriptionTier();

    // Don't show KI button if user doesn't have access
    if (!hasFeature('ki_access')) {
        return null;
    }
  const { kiAccess, hasBundle, tier } = useSubscription();

  // KI nur für Pro+ oder Bundle
  const hasKIAccess = kiAccess || hasBundle || tier === "pro" || tier === "business";

  if (!hasKIAccess) {
    return null;
  }

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 z-40"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      )}

      <KIChat
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        context={context}
      />
    </>
  );
}