import { useEffect } from 'react';

const CACHE_KEY = 'hausmeister_offline_tasks';
const CACHE_TIMESTAMP_KEY = 'hausmeister_offline_tasks_timestamp';
const CACHE_DURATION = 1000 * 60 * 30; // 30 minutes

export function useOfflineTaskCache() {
    const cacheTasks = (tasks) => {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(tasks));
            localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
        } catch (error) {
            console.error('Error caching tasks:', error);
        }
    };

    const getCachedTasks = () => {
        try {
            const cached = localStorage.getItem(CACHE_KEY);
            const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
            
            if (!cached || !timestamp) return null;
            
            const age = Date.now() - parseInt(timestamp);
            if (age > CACHE_DURATION) {
                // Cache expired
                localStorage.removeItem(CACHE_KEY);
                localStorage.removeItem(CACHE_TIMESTAMP_KEY);
                return null;
            }
            
            return JSON.parse(cached);
        } catch (error) {
            console.error('Error reading cached tasks:', error);
            return null;
        }
    };

    const clearCache = () => {
        localStorage.removeItem(CACHE_KEY);
        localStorage.removeItem(CACHE_TIMESTAMP_KEY);
    };

    return {
        cacheTasks,
        getCachedTasks,
        clearCache
    };
}

export function OfflineIndicator() {
    const [isOnline, setIsOnline] = React.useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    if (isOnline) return null;

    return (
        <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-white text-center py-2 text-sm font-medium z-50">
            📵 Offline-Modus - Änderungen werden synchronisiert sobald du wieder online bist
        </div>
    );
}