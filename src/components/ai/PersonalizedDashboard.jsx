import React, { useState } from 'react';
import SmartRecommendations from './SmartRecommendations';
import InsightsPanel from './InsightsPanel';
import PredictiveActions from './PredictiveActions';

export default function PersonalizedDashboard({ userContext = {} }) {
  const [activeTab, setActiveTab] = useState('recommendations');

  const tabs = [
    { id: 'recommendations', label: 'Empfehlungen', icon: '💡' },
    { id: 'insights', label: 'Insights', icon: '📊' },
    { id: 'actions', label: 'Aktionen', icon: '⚡' }
  ];

  const handleRecommendationAction = (action) => {
    console.log('Recommended action:', action);
    // Action execution logic here
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-2 bg-white dark:bg-gray-900 p-2 rounded-lg border border-gray-200 dark:border-gray-800">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'recommendations' && (
          <SmartRecommendations 
            context={userContext}
            onActionClick={handleRecommendationAction}
          />
        )}
        {activeTab === 'insights' && (
          <InsightsPanel dataType="all" timeRange="30d" />
        )}
        {activeTab === 'actions' && (
          <PredictiveActions entityType="all" limit={10} />
        )}
      </div>
    </div>
  );
}