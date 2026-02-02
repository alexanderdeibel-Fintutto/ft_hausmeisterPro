import React from 'react';
import { WifiOff } from 'lucide-react';

export default function OfflineBanner() {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);

  React.useEffect(() => {
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));
  }, []);

  if (isOnline) return null;

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 rounded">
      <div className="flex items-center gap-3">
        <WifiOff className="w-5 h-5 text-yellow-600" />
        <p className="text-sm text-yellow-800">
          <strong>Offline Modus:</strong> Du kannst frühere Konversationen ansehen, aber keine neuen erstellen.
        </p>
      </div>
    </div>
  );
}