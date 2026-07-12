import React, { useEffect, useRef } from 'react';
import axios from 'axios';
import { getToken } from '../utils/auth';

const API = 'http://localhost:5000/api';

/**
 * While the driver is on the driver portal, shares GPS only for the
 * **active** (ongoing) ride — starts automatically when the driver taps "Start ride".
 */
export default function DriverLocationPublisher() {
    const rideIdRef = useRef(null);
    const lastSentRef = useRef(0);

    useEffect(() => {
        const token = getToken();
        if (!token) return undefined;

        const refreshRide = async () => {
            try {
                const { data } = await axios.get(`${API}/rides/driver`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const rides = data.rides || [];
                const active = rides.find((r) => r.status === 'active');
                rideIdRef.current = active?._id || null;
            } catch {
                rideIdRef.current = null;
            }
        };

        refreshRide();
        const refreshTimer = setInterval(refreshRide, 45000);

        if (!navigator.geolocation) {
            return () => clearInterval(refreshTimer);
        }

        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const rideId = rideIdRef.current;
                if (!rideId) return;
                const now = Date.now();
                if (now - lastSentRef.current < 8000) return;
                lastSentRef.current = now;
                axios
                    .patch(
                        `${API}/rides/${rideId}/location`,
                        {
                            lat: pos.coords.latitude,
                            lng: pos.coords.longitude
                        },
                        { headers: { Authorization: `Bearer ${token}` } }
                    )
                    .catch(() => {});
            },
            () => {},
            { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
        );

        return () => {
            clearInterval(refreshTimer);
            navigator.geolocation.clearWatch(watchId);
        };
    }, []);

    return null;
}
