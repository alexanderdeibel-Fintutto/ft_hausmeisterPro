import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Card } from '@/components/ui/card';
import { MapPin, Users, Clock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import 'leaflet/dist/leaflet.css';

export default function TeamGPSMap() {
  const [locations, setLocations] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);

  useEffect(() => {
    loadTeamLocations();
    const interval = setInterval(loadTeamLocations, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, []);

  const loadTeamLocations = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const timeEntries = await base44.entities.TimeEntry.filter({
        start_time: { $gte: today }
      });

      const locationsWithPath = timeEntries
        .filter(e => e.start_latitude && e.start_longitude)
        .map(e => ({
          id: e.id,
          user_id: e.user_id,
          lat: e.start_latitude,
          lng: e.start_longitude,
          time: e.start_time,
          building_id: e.building_id
        }));

      setLocations(locationsWithPath);
    } catch (error) {
      console.error('Failed to load GPS data:', error);
    }
  };

  if (locations.length === 0) {
    return (
      <Card className="p-6">
        <p className="text-center text-gray-500">
          📍 Keine GPS-Daten verfügbar
        </p>
      </Card>
    );
  }

  // Group by user
  const userPaths = locations.reduce((acc, loc) => {
    if (!acc[loc.user_id]) acc[loc.user_id] = [];
    acc[loc.user_id].push(loc);
    return acc;
  }, {});

  const center = [
    locations[0].lat,
    locations[0].lng
  ];

  return (
    <Card className="overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <h3 className="font-bold flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          📍 Team-Standorte (Heute)
        </h3>
      </div>

      <div style={{ height: '500px' }}>
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />

          {Object.entries(userPaths).map(([userId, path], idx) => {
            const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];
            const color = colors[idx % colors.length];

            return (
              <React.Fragment key={userId}>
                {/* Path */}
                <Polyline
                  positions={path.map(p => [p.lat, p.lng])}
                  color={color}
                  weight={3}
                  opacity={0.6}
                />

                {/* Current position */}
                <Marker position={[path[path.length - 1].lat, path[path.length - 1].lng]}>
                  <Popup>
                    <div className="p-2">
                      <p className="font-bold">👤 {userId.substring(0, 8)}</p>
                      <p className="text-sm text-gray-600">
                        ⏰ {new Date(path[path.length - 1].time).toLocaleTimeString('de-DE')}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            );
          })}
        </MapContainer>
      </div>

      <div className="p-4 bg-gray-50 border-t">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            <span className="font-medium">{Object.keys(userPaths).length} Mitarbeiter aktiv</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-green-600" />
            <span className="font-medium">Live-Tracking</span>
          </div>
        </div>
      </div>
    </Card>
  );
}