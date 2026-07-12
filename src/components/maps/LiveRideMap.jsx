import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * OpenStreetMap + Leaflet — driver + optional rider markers.
 * No Google API key required.
 */
export default function LiveRideMap({
    driverLat,
    driverLng,
    riderLat,
    riderLng,
    height = 320,
    className = ''
}) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const layersRef = useRef({ driver: null, rider: null });

    useEffect(() => {
        if (!mapRef.current) return;

        if (!mapInstanceRef.current) {
            mapInstanceRef.current = L.map(mapRef.current, {
                zoomControl: true
            }).setView([19.076, 72.8777], 12);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }).addTo(mapInstanceRef.current);
        }

        const map = mapInstanceRef.current;

        if (layersRef.current.driver) {
            map.removeLayer(layersRef.current.driver);
            layersRef.current.driver = null;
        }
        if (layersRef.current.rider) {
            map.removeLayer(layersRef.current.rider);
            layersRef.current.rider = null;
        }

        const bounds = [];

        if (driverLat != null && driverLng != null && !Number.isNaN(driverLat) && !Number.isNaN(driverLng)) {
            const m = L.circleMarker([driverLat, driverLng], {
                radius: 11,
                color: '#355872',
                weight: 3,
                fillColor: '#7AAACE',
                fillOpacity: 0.95
            })
                .addTo(map)
                .bindPopup('<strong>Driver</strong><br/>Live GPS');
            layersRef.current.driver = m;
            bounds.push([driverLat, driverLng]);
        }

        if (riderLat != null && riderLng != null && !Number.isNaN(riderLat) && !Number.isNaN(riderLng)) {
            const m = L.circleMarker([riderLat, riderLng], {
                radius: 9,
                color: '#2d6a4f',
                weight: 2,
                fillColor: '#95d5b2',
                fillOpacity: 0.95
            })
                .addTo(map)
                .bindPopup('<strong>You</strong>');
            layersRef.current.rider = m;
            bounds.push([riderLat, riderLng]);
        }

        if (bounds.length === 2) {
            map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
        } else if (bounds.length === 1) {
            map.setView(bounds[0], 14);
        }

        setTimeout(() => map.invalidateSize(), 200);
    }, [driverLat, driverLng, riderLat, riderLng]);

    useEffect(() => {
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    return (
        <div
            ref={mapRef}
            className={`border border-gray-200 overflow-hidden ${className}`}
            style={{ height, width: '100%', minHeight: height }}
        />
    );
}
