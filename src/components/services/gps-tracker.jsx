import { supabase } from './supabase';

/**
 * GPS-Tracker Service für Standortverfolgung
 */
export const gpsTracker = {
    /**
     * Starte die Standortverfolgung
     * @param {string} userId - Benutzer-ID
     * @param {string} taskId - Aufgaben-ID
     * @param {function} onLocationUpdate - Callback für Positions-Updates
     * @returns {function} Unsubscribe-Funktion
     */
    startTracking(userId, taskId, onLocationUpdate) {
        let watchId = null;

        if (!navigator.geolocation) {
            console.error('Geolocation nicht verfügbar');
            return () => {};
        }

        watchId = navigator.geolocation.watchPosition(
            async (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                const timestamp = new Date().toISOString();

                // Speichere im State
                if (onLocationUpdate) {
                    onLocationUpdate({ latitude, longitude, accuracy, timestamp });
                }

                // Speichere in Supabase
                try {
                    await supabase
                        .from('gps_tracks')
                        .insert([{
                            user_id: userId,
                            task_id: taskId,
                            latitude,
                            longitude,
                            accuracy,
                            timestamp
                        }]);
                } catch (error) {
                    console.error('GPS tracking error:', error);
                }
            },
            (error) => {
                console.error('Geolocation error:', error);
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );

        // Rückgabe der Stop-Funktion
        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
            }
        };
    },

    /**
     * Hole aktuellen Standort einmalig
     */
    async getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation nicht verfügbar'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    reject(error);
                }
            );
        });
    },

    /**
     * Berechne Distanz zwischen zwei Punkten (Haversine-Formel)
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Erdradius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distanz in km
    },

    /**
     * Hole GPS-Tracks für einen Task
     */
    async getTaskTracks(taskId) {
        try {
            const { data, error } = await supabase
                .from('gps_tracks')
                .select('*')
                .eq('task_id', taskId)
                .order('timestamp', { ascending: true });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error fetching tracks:', error);
            return [];
        }
    },

    /**
     * Berechne Routen-Statistiken
     */
    calculateRouteStats(tracks) {
        if (tracks.length < 2) return null;

        let totalDistance = 0;
        let minAccuracy = tracks[0].accuracy;
        let maxAccuracy = tracks[0].accuracy;

        for (let i = 1; i < tracks.length; i++) {
            const distance = this.calculateDistance(
                tracks[i - 1].latitude,
                tracks[i - 1].longitude,
                tracks[i].latitude,
                tracks[i].longitude
            );
            totalDistance += distance;
            minAccuracy = Math.min(minAccuracy, tracks[i].accuracy);
            maxAccuracy = Math.max(maxAccuracy, tracks[i].accuracy);
        }

        const startTime = new Date(tracks[0].timestamp);
        const endTime = new Date(tracks[tracks.length - 1].timestamp);
        const duration = (endTime - startTime) / 1000 / 60; // in Minuten

        return {
            totalDistance: parseFloat(totalDistance.toFixed(2)),
            duration: parseFloat((duration / 60).toFixed(2)), // in Stunden
            trackPoints: tracks.length,
            minAccuracy: parseFloat(minAccuracy.toFixed(0)),
            maxAccuracy: parseFloat(maxAccuracy.toFixed(0))
        };
    }
};

export default gpsTracker;