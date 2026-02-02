import React from 'react';
import InteractiveChart from './InteractiveChart';
import SparklinesList from './SparklinesList';
import Heatmap from './Heatmap';
import ComparisonView from './ComparisonView';

// Sample data for all charts
const lineChartData = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 500 },
  { name: 'Apr', value: 450 },
  { name: 'May', value: 600 },
];

const sparklineItems = [
  {
    label: 'Einnahmen',
    value: '€12,450',
    trend: 15,
    sparkData: [
      { value: 100 }, { value: 120 }, { value: 110 }, { value: 130 },
      { value: 125 }, { value: 140 }, { value: 150 }
    ]
  },
  {
    label: 'Ausgaben',
    value: '€3,200',
    trend: -5,
    sparkData: [
      { value: 80 }, { value: 85 }, { value: 75 }, { value: 70 },
      { value: 65 }, { value: 60 }, { value: 55 }
    ]
  },
];

const heatmapData = Array.from({ length: 28 }, (_, i) => ({
  label: `Tag ${i + 1}`,
  value: Math.floor(Math.random() * 100)
}));

const comparisonData = [
  { name: '2024', '2024': 4000, '2025': 4500 },
  { name: '2025', '2024': 3000, '2025': 3200 },
  { name: '2026', '2024': 5000, '2025': 5500 },
];

export default function ChartShowcase() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <InteractiveChart title="Revenue Trend" data={lineChartData} type="line" />
      <SparklinesList items={sparklineItems} title="Quick Stats" />
      <Heatmap title="Payment Calendar" data={heatmapData} />
      <ComparisonView title="Year Comparison" data={comparisonData} />
    </div>
  );
}