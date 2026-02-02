import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function LoadingSkeleton({ rows = 3 }) {
  return (
    <Card>
      <CardHeader>
        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <div className="h-3 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 w-3/4 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}