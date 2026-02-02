import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import SemanticSearch from '../components/search/SemanticSearch';
import SmartRecommendations from '../components/search/SmartRecommendations';

export default function AdvancedSearchHub() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Search className="w-8 h-8" />
          Advanced Search & Discovery
        </h1>
        <p className="text-gray-600 mt-1">Semantic Search, Recommendations & Saved Searches</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SemanticSearch />
        <SmartRecommendations />
      </div>
    </div>
  );
}