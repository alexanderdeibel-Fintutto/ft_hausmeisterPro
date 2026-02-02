import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { base44 } from '@/api/base44Client';
import L from 'leaflet';
import { Card } from '@/components/ui/card';
import { Loader2, MapPin, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function TechnicianMapView() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [technicianNames, setTechnicianNames] = useState({});

  useEffect(() => {
    loadLocations();

    // Subscribe to location updates
    const unsubscribe = base44.entities.TechnicianLocation.subscribe((event) => {
      if (event.type === 'create' || event.type === 'update') {
        loadLocations();
      }
    });

    // Refresh every 30 seconds
    const interval = setInterval(loadLocations, 30000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const loadLocations = async () => {
    try {
      const { data } = await base44.functions.invoke('getTechnicianLocations', {});

      if (data.success) {
        setLocations(data.locations);
        
        // Fetch user names
        const users = await base44.asServiceRole.entities.User.list();
        const nameMap = {};
        users.forEach(u => {
          nameMap[u.id] = u.full_name || u.email;
        });
        setTechnicianNames(nameMap);
      }
    } catch (error) {
      console.error('Error loading locations:', error);
      toast.error('Fehler beim Laden der Positionen');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-4 flex items-center justify-center h-96">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Lade Techniker-Positionen...
      </Card>
    );
  }

  if (locations.length === 0) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">Keine aktiven Techniker mit Tracking</p>
      </Card>
    );
  }

  // Calculate bounds
  const bounds = locations.length > 0
    ? [[
        Math.min(...locations.map(l => l.latitude)),
        Math.min(...locations.map(l => l.longitude))
      ], [
        Math.max(...locations.map(l => l.latitude)),
        Math.max(...locations.map(l => l.longitude))
      ]]
    : [[51.5, 10], [51.5, 10]];

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-5 h-5 text-emerald-600" />
        <h3 className="font-semibold">Techniker-Positionen</h3>
        <span className="ml-auto text-sm text-gray-500">
          {locations.length} aktiv
        </span>
      </div>

      <MapContainer
        bounds={bounds}
        style={{ height: '500px', borderRadius: '8px' }}
        zoom={13}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {locations.map((location) => (
          <Marker
            key={location.id}
            position={[location.latitude, location.longitude]}
            icon={L.icon({
              iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
              shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
              shadowSize: [41, 41]
            })}
          >
            <Popup>
              <div className="space-y-2 text-sm">
                <p className="font-semibold">
                  {technicianNames[location.user_id] || 'Techniker'}
                </p>
                <p>Breite: {location.latitude.toFixed(4)}</p>
                <p>Länge: {location.longitude.toFixed(4)}</p>
                <p>Genauigkeit: ±{Math.round(location.accuracy)}m</p>
                {location.speed && <p>Geschwindigkeit: {location.speed.toFixed(1)} km/h</p>}
                <p className="text-xs text-gray-500">
                  {new Date(location.timestamp).toLocaleString('de-DE')}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* List view */}
      <div className="mt-4 space-y-2">
        {locations.map((location) => (
          <div key={location.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <div>
              <p className="font-medium text-sm">
                {technicianNames[location.user_id] || 'Techniker'}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(location.timestamp).toLocaleTimeString('de-DE')}
              </p>
            </div>
            <div className="text-right text-xs text-gray-600">
              <p>±{Math.round(location.accuracy)}m</p>
              {location.building_id && <p className="text-emerald-600">Im Gebäude</p>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}