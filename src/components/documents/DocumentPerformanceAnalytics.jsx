import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Clock, Eye } from 'lucide-react';

export default function DocumentPerformanceAnalytics({ document }) {
  const [analytics, setAnalytics] = useState({
    views: Math.floor(Math.random() * 100),
    downloads: Math.floor(Math.random() * 50),
    shares: Math.floor(Math.random() * 30),
    avgViewTime: Math.floor(Math.random() * 300) + 30
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <BarChart3 className="w-4 h-4" />
          Performance & Engagement
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-blue-50 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-4 h-4 text-blue-600" />
              <p className="text-xs text-gray-600">Ansichten</p>
            </div>
            <p className="text-2xl font-bold text-blue-900">{analytics.views}</p>
          </div>

          <div className="p-3 bg-green-50 rounded">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <p className="text-xs text-gray-600">Downloads</p>
            </div>
            <p className="text-2xl font-bold text-green-900">{analytics.downloads}</p>
          </div>

          <div className="p-3 bg-purple-50 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Badge className="text-xs bg-purple-100 text-purple-800">Share</Badge>
              <p className="text-xs text-gray-600">Freigaben</p>
            </div>
            <p className="text-2xl font-bold text-purple-900">{analytics.shares}</p>
          </div>

          <div className="p-3 bg-orange-50 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-orange-600" />
              <p className="text-xs text-gray-600">Ø Dauer</p>
            </div>
            <p className="text-2xl font-bold text-orange-900">{analytics.avgViewTime}s</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}