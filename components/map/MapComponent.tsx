import React, { useMemo } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { Geofence } from '@/types';

interface MarkerData {
  lat: number;
  lng: number;
  label: string;
  status: string;
}

interface MapComponentProps {
  latitude: number;
  longitude: number;
  markers?: MarkerData[];
  geofences?: Geofence[];
  routePoints?: { lat: number; lng: number }[];
  zoom?: number;
  height?: number;
}

export default function MapComponent({
  latitude,
  longitude,
  markers = [],
  geofences = [],
  routePoints = [],
  zoom = 15,
  height = 300,
}: MapComponentProps) {
  const html = useMemo(() => buildMapHTML(latitude, longitude, markers, geofences, routePoints, zoom), [
    latitude, longitude, markers, geofences, routePoints, zoom,
  ]);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { height }]}>
        <iframe
          srcDoc={html}
          style={{ border: 'none', width: '100%', height: '100%', borderRadius: Radius.lg }}
          title="map"
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        javaScriptEnabled
      />
    </View>
  );
}

function buildMapHTML(
  lat: number,
  lng: number,
  markers: MarkerData[],
  geofences: Geofence[],
  routePoints: { lat: number; lng: number }[],
  zoom: number,
): string {
  const allMarkers = [{ lat, lng, label: 'Child', status: 'safe' }, ...markers];

  const markersJS = allMarkers.map((m) => {
    const color = m.status === 'sos' ? '#FF4D00' : m.status === 'danger' ? '#E63946' : '#2DC653';
    return `
      L.circleMarker([${m.lat}, ${m.lng}], {
        radius: 10,
        color: '${color}',
        fillColor: '${color}',
        fillOpacity: 0.9,
        weight: 3
      }).bindPopup('<b>${m.label}</b>').addTo(map);

      L.circleMarker([${m.lat}, ${m.lng}], {
        radius: 20,
        color: '${color}',
        fillColor: '${color}',
        fillOpacity: 0.15,
        weight: 1
      }).addTo(map);
    `;
  }).join('');

  const geofencesJS = geofences.map((g) => {
    const color = g.is_active ? '#3E92CC' : '#8A9BB0';
    return `
      L.circle([${g.center_lat}, ${g.center_lng}], {
        radius: ${g.radius},
        color: '${color}',
        fillColor: '${color}',
        fillOpacity: 0.1,
        weight: 2,
        dashArray: '6 4'
      }).bindPopup('<b>${g.name}</b><br/>Radius: ${g.radius}m').addTo(map);
    `;
  }).join('');

  const routeJS = routePoints.length > 1 ? `
    L.polyline([${routePoints.map(p => `[${p.lat},${p.lng}]`).join(',')}], {
      color: '#3E92CC',
      weight: 3,
      opacity: 0.7,
      dashArray: '8 4'
    }).addTo(map);
  ` : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
    .leaflet-popup-content-wrapper {
      border-radius: 10px;
      font-family: -apple-system, sans-serif;
      font-size: 13px;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true, attributionControl: false }).setView([${lat}, ${lng}], ${zoom});
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(map);
    ${markersJS}
    ${geofencesJS}
    ${routeJS}
  </script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.mapBackground,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
