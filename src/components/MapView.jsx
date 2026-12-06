import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../context/AppContext.jsx';

function createPinIcon(label, tone = 'default') {
  const colors = {
    cheapest: { bg: '#059669', border: '#065f46' },
    expensive: { bg: '#dc2626', border: '#991b1b' },
    user: { bg: '#2563eb', border: '#1e40af' },
    default: { bg: '#0f766e', border: '#115e59' },
  };
  const { bg, border } = colors[tone] || colors.default;

  return L.divIcon({
    className: 'veggie-map-pin',
    html: `<div style="background:${bg};border:2px solid ${border};color:#fff;padding:3px 8px;border-radius:9999px;font-weight:700;font-size:12px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.28);transform:translate(-50%,-50%);">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function MapClickHandler({ onPickLocation }) {
  useMapEvents({
    click(e) {
      if (onPickLocation) {
        onPickLocation({
          lat: Number(e.latlng.lat.toFixed(5)),
          lng: Number(e.latlng.lng.toFixed(5)),
        });
      }
    },
  });
  return null;
}

function RecenterMap({ center }) {
  const map = useMap();
  const lat = center?.[0];
  const lng = center?.[1];

  useEffect(() => {
    if (typeof lat === 'number' && typeof lng === 'number') {
      map.setView([lat, lng]);
    }
  }, [map, lat, lng]);

  return null;
}

export default function MapView({
  markers = [],
  center,
  zoom = 14,
  height = '380px',
  pickable = false,
  pickedLocation = null,
  onPickLocation,
}) {
  const { userLocation, t } = useApp();
  const mapCenter = center || [userLocation.lat, userLocation.lng];

  const prices = markers.map((m) => m.price).filter((p) => typeof p === 'number');
  const minPrice = prices.length ? Math.min(...prices) : null;
  const maxPrice = prices.length ? Math.max(...prices) : null;

  return (
    <div
      className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100"
      style={{ height }}
    >
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterMap center={mapCenter} />

        {pickable && <MapClickHandler onPickLocation={onPickLocation} />}

        {pickable && pickedLocation && (
          <Marker
            position={[pickedLocation.lat, pickedLocation.lng]}
            icon={createPinIcon('📍 Selected', 'cheapest')}
          />
        )}

        {!pickable && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={createPinIcon('📍 You', 'user')}
          >
            <Popup>
              <span className="font-semibold text-sm">{t.areaLabel}</span>
            </Popup>
          </Marker>
        )}

        {markers.map((m) => {
          let tone = 'default';
          if (typeof m.price === 'number' && minPrice !== maxPrice) {
            if (m.price === minPrice) tone = 'cheapest';
            else if (m.price === maxPrice) tone = 'expensive';
          }
          const pinText = typeof m.price === 'number' ? `₹${m.price}` : m.shopName;

          return (
            <Marker
              key={m.shopId}
              position={[m.lat, m.lng]}
              icon={createPinIcon(pinText, tone)}
            >
              <Popup>
                <div className="space-y-1 min-w-36">
                  <p className="font-bold text-slate-900 text-sm">{m.shopName}</p>
                  {typeof m.price === 'number' && (
                    <p className="text-emerald-700 font-extrabold text-base">
                      ₹{m.price} {t.home.perKg}
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    {m.distanceKm} {t.compare.kmAway} • ★ {m.rating}
                  </p>
                  <Link
                    to={`/shop/${m.shopId}`}
                    className="inline-block text-xs font-semibold text-emerald-700 underline pt-1"
                  >
                    {t.compare.viewShop}
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
