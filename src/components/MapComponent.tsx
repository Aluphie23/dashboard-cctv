'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Camera, MapPin, Activity } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export default function MapComponent({ cameras }: { cameras: any[] }) {
  useEffect(() => {
    // Fix for default marker icon in leaflet with webpack/nextjs
    const DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41]
    });
    L.Marker.prototype.options.icon = DefaultIcon;
  }, []);

  // Center to Kendari City as default if no cameras have coordinates
  const defaultCenter = [-3.9984597, 122.5129742];
  
  // Find the first camera with coordinates to center the map, otherwise use default
  const centerCamera = cameras.find(c => c.latitude && c.longitude);
  const center = centerCamera ? [centerCamera.latitude, centerCamera.longitude] : defaultCenter;
  
  return (
    <MapContainer center={center as any} zoom={13} style={{ height: '600px', width: '100%', zIndex: 10, borderRadius: '0.5rem' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {cameras.map((camera) => (
        camera.latitude && camera.longitude ? (
          <Marker key={camera.id} position={[camera.latitude, camera.longitude]}>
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
                <Link href={`/?camera=${camera.id}`} className="block w-full text-center bg-blue-600 text-white py-1.5 rounded-md hover:bg-blue-700 transition-colors">
                  Lihat Kamera
                </Link>
              </div>
            </Popup>
          </Marker>
        ) : null
      ))}
    </MapContainer>
  );
}
