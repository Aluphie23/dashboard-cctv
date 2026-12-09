'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Camera, MapPin, Activity } from 'lucide-react';
import Link from 'next/link';
import type { CameraData } from '@/lib/use-cameras';

// Bundlers break Leaflet's default marker image paths; these are copies of leaflet/dist/images in public/.
L.Marker.prototype.options.icon = L.icon({
  iconUrl: '/leaflet/marker-icon.png',
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  shadowUrl: '/leaflet/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

// Kendari, used until a camera with coordinates is known.
const DEFAULT_CENTER: [number, number] = [-3.9984597, 122.5129742];

export default function MapComponent({ cameras, cameraHref }: { cameras: CameraData[]; cameraHref: (id: number) => string }) {
  const located = cameras.filter((c) => c.latitude != null && c.longitude != null);
  const center: [number, number] = located[0] ? [located[0].latitude!, located[0].longitude!] : DEFAULT_CENTER;

  return (
    <MapContainer center={center} zoom={13} className="h-full w-full rounded-lg z-10">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {located.map((camera) => (
        <Marker key={camera.id} position={[camera.latitude!, camera.longitude!]}>
          <Popup>
            <div className="text-sm w-48">
              <h3 className="font-bold flex items-center mb-1 text-zinc-900">
                <Camera className="w-4 h-4 mr-1 text-zinc-500" /> {camera.nama}
              </h3>
              <p className="flex items-center text-zinc-600 mb-2">
                <MapPin className="w-3 h-3 mr-1 text-zinc-400" /> {camera.lokasi}
              </p>
              <div className="flex items-center justify-between mb-3 bg-zinc-100 p-1.5 rounded">
                <span className="text-zinc-600 text-xs font-medium flex items-center">
                  <Activity className="w-3 h-3 mr-1" /> Status
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold text-white ${camera.status === 'online' ? 'bg-green-500' : 'bg-red-500'}`}>
                  {camera.status.toUpperCase()}
                </span>
              </div>
              <Link
                href={cameraHref(camera.id)}
                className="block w-full text-center bg-blue-600 !text-white py-1.5 rounded-md hover:bg-blue-700 transition-colors"
              >
                Lihat Kamera
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
