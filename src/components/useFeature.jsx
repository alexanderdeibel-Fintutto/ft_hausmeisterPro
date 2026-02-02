import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import useAuth from './useAuth';

export default function useFeature(featureName) {
    // Subscription system removed - all features available
    const [hasAccess] = useState(true);
    const [loading] = useState(false);

    return { hasAccess, loading };
}