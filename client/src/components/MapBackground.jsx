import { useEffect, useState, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// ===== Fix icônes Leaflet =====
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const API_BASE = import.meta.env.VITE_API_URL || '/api'

// ===== Icônes personnalisées =====
const departureIcon = L.divIcon({
  className: '',
  html: `<div style="
        width: 26px; height: 26px; border-radius: 50%;
        background: #5B60EE; border: 3px solid white;
        box-shadow: 0 2px 12px rgba(91,96,238,0.6);
        display: flex; align-items: center; justify-content: center;
    "><div style="width:8px;height:8px;border-radius:50%;background:white"></div></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
})

const arrivalIcon = L.divIcon({
  className: '',
  html: `<div style="
        width: 26px; height: 26px; border-radius: 50%;
        background: #EF4444; border: 3px solid white;
        box-shadow: 0 2px 12px rgba(239,68,68,0.6);
        display: flex; align-items: center; justify-content: center;
    "><div style="width:8px;height:8px;border-radius:50%;background:white"></div></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
})

const fuelIcon = L.divIcon({
  className: '',
  html: `<div style="
        width: 22px; height: 22px; border-radius: 50%;
        background: #10B981; border: 2px solid white;
        box-shadow: 0 1px 8px rgba(16,185,129,0.4);
        display: flex; align-items: center; justify-content: center;
        font-size: 11px; line-height: 1;
    ">⛽</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

const restStopIcon = L.divIcon({
  className: '',
  html: `<div style="
        width: 22px; height: 22px; border-radius: 50%;
        background: #F59E0B; border: 2px solid white;
        box-shadow: 0 1px 8px rgba(245,158,11,0.4);
        display: flex; align-items: center; justify-content: center;
        font-size: 11px; line-height: 1;
    ">☕</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

const MOROCCO_CENTER = [31.7917, -7.0926]
const DEFAULT_ZOOM = 6

// ===== Dictionnaire villes marocaines =====
const CITY_COORDS = {
  casablanca: [33.5731, -7.5898],
  rabat: [34.0209, -6.8416],
  marrakech: [31.6295, -7.9811],
  fes: [34.0331, -5.0003],
  tanger: [35.7595, -5.8340],
  agadir: [30.4278, -9.5981],
  meknes: [33.8935, -5.5547],
  oujda: [34.6814, -1.9086],
  kenitra: [34.2610, -6.5802],
  tetouan: [35.5785, -5.3684],
  safi: [32.2994, -9.2372],
  mohammedia: [33.6866, -7.3830],
  'el jadida': [33.2316, -8.5007],
  'beni mellal': [32.3373, -6.3498],
  nador: [35.1681, -2.9335],
  taza: [34.2100, -4.0100],
  settat: [33.0011, -7.6166],
  khouribga: [32.8811, -6.9063],
  berrechid: [33.2650, -7.5880],
  khemisset: [33.8242, -6.0664],
  errachidia: [31.9314, -4.4267],
  ouarzazate: [30.9202, -6.8938],
  essaouira: [31.5085, -9.7595],
  ifrane: [33.5228, -5.1110],
  chefchaouen: [35.1688, -5.2636],
  larache: [35.1932, -6.1568],
  guelmim: [28.9836, -10.0572],
  tiznit: [29.6974, -9.8022],
  taroudant: [30.4702, -8.8760],
  midelt: [32.6852, -4.7451],
  laayoune: [27.1536, -13.2034],
  dakhla: [23.6848, -15.9580],
  casa: [33.5731, -7.5898],
  marrakesh: [31.6295, -7.9811],
  tangier: [35.7595, -5.8340],
  fez: [34.0331, -5.0003],
}

function getCoords(place) {
  if (!place) return null

  const lat = place.location?.lat ?? place.lat
  const lng = place.location?.lng ?? place.lng

  if (typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng)) {
    if (lat !== 0 || lng !== 0) return [lat, lng]
  }

  const cityName = place.city || place.name || ''
  if (cityName) {
    const normalized = cityName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()

    if (CITY_COORDS[normalized]) return CITY_COORDS[normalized]

    for (const [key, coords] of Object.entries(CITY_COORDS)) {
      const normalizedKey = key.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      if (normalized.includes(normalizedKey) || normalizedKey.includes(normalized)) {
        return coords
      }
    }
  }

  return null
}

// ===== APPELS API VIA LE BACKEND (pas de CORS) =====

async function fetchRealRoute(startCoords, endCoords) {
  try {
    const url = `${API_BASE}/map/route?startLat=${startCoords[0]}&startLng=${startCoords[1]}&endLat=${endCoords[0]}&endLng=${endCoords[1]}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Backend route HTTP ${res.status}`)

    const data = await res.json()

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('Aucun itinéraire trouvé')
    }

    const route = data.routes[0]
    // GeoJSON [lng, lat] → Leaflet [lat, lng]
    const coordinates = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
    const durationMinutes = Math.round(route.duration / 60)
    const distanceKm = Math.round(route.distance / 1000)

    console.log(`🛣️ Route OSRM: ${distanceKm}km, ${durationMinutes}min, ${coordinates.length} points`)

    return { coordinates, durationMinutes, distanceKm }
  } catch (error) {
    console.warn('⚠️ Impossible de charger la route OSRM:', error.message)
    return null
  }
}

async function fetchRestStops(startCoords, endCoords) {
  try {
    const url = `${API_BASE}/map/rest-stops?startLat=${startCoords[0]}&startLng=${startCoords[1]}&endLat=${endCoords[0]}&endLng=${endCoords[1]}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Backend rest-stops HTTP ${res.status}`)

    const data = await res.json()
    if (!data.elements) return []

    const stops = data.elements
      .filter((el) => el.lat && el.lon)
      .map((el) => ({
        id: el.id,
        lat: el.lat,
        lng: el.lon,
        name: el.tags?.name || el.tags?.brand || el.tags?.operator || null,
        type: el.tags?.amenity === 'fuel' ? 'fuel' : 'rest',
        brand: el.tags?.brand || null,
        opening: el.tags?.opening_hours || null,
      }))

    // Filtrer pour garder seulement ceux proches de la route directe
    const filtered = filterNearRoute(stops, startCoords, endCoords, 0.2)
    console.log(`📍 ${filtered.length} stations trouvées (${stops.length} dans la zone)`)
    return filtered
  } catch (error) {
    console.warn('⚠️ Impossible de charger les stations:', error.message)
    return []
  }
}

function filterNearRoute(stops, start, end, maxDist) {
  return stops.filter((stop) => {
    const d = pointToSegmentDistance([stop.lat, stop.lng], start, end)
    return d <= maxDist
  })
}

function pointToSegmentDistance(point, lineStart, lineEnd) {
  const [px, py] = point
  const [x1, y1] = lineStart
  const [x2, y2] = lineEnd
  const dx = x2 - x1
  const dy = y2 - y1
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2)
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq
  t = Math.max(0, Math.min(1, t))
  const nearX = x1 + t * dx
  const nearY = y1 + t * dy
  return Math.sqrt((px - nearX) ** 2 + (py - nearY) ** 2)
}

// ===== MapUpdater — charge la route + stations, anime la caméra =====
function MapUpdater({ ride, onRouteLoaded, onRestStopsLoaded }) {
  const map = useMap()
  const abortRef = useRef(null)

  useEffect(() => {
    if (abortRef.current) abortRef.current.cancelled = true
    const thisRequest = { cancelled: false }
    abortRef.current = thisRequest

    if (!ride) {
      onRouteLoaded(null)
      onRestStopsLoaded([])
      map.flyTo(MOROCCO_CENTER, DEFAULT_ZOOM, { duration: 1 })
      return
    }

    const start = getCoords(ride.departure)
    const end = getCoords(ride.arrival)

    if (!start || !end) {
      if (start) map.flyTo(start, 10, { duration: 1.2 })
      else if (end) map.flyTo(end, 10, { duration: 1.2 })
      return
    }

    // Zoom immédiat vers les bounds
    const bounds = L.latLngBounds(L.latLng(start[0], start[1]), L.latLng(end[0], end[1]))
    map.flyToBounds(bounds, { padding: [100, 100], duration: 1.5, maxZoom: 12 })

    // Charger en parallèle
    const loadAll = async () => {
      const [route, stops] = await Promise.all([
        fetchRealRoute(start, end),
        fetchRestStops(start, end),
      ])

      if (thisRequest.cancelled) return

      if (route) {
        onRouteLoaded(route)
        // Re-ajuster les bounds sur la route réelle
        if (route.coordinates.length > 2) {
          const routeBounds = L.latLngBounds(route.coordinates)
          map.flyToBounds(routeBounds, { padding: [80, 80], duration: 0.8, maxZoom: 12 })
        }
      } else {
        // Fallback ligne droite
        onRouteLoaded({ coordinates: [start, end], durationMinutes: null, distanceKm: null })
      }

      onRestStopsLoaded(stops)
    }

    loadAll()

    return () => { thisRequest.cancelled = true }
  }, [ride, map])

  return null
}

// ===== Composant Principal =====
function MapBackground({ selectedRide, isDarkMode = false }) {
  const [routeData, setRouteData] = useState(null)
  const [restStops, setRestStops] = useState([])

  const startCoords = selectedRide ? getCoords(selectedRide.departure) : null
  const endCoords = selectedRide ? getCoords(selectedRide.arrival) : null
  const routePositions = routeData?.coordinates || (startCoords && endCoords ? [startCoords, endCoords] : null)

  const hours = routeData?.durationMinutes ? Math.floor(routeData.durationMinutes / 60) : 0
  const mins = routeData?.durationMinutes ? routeData.durationMinutes % 60 : 0
  const fuelCount = restStops.filter((s) => s.type === 'fuel').length
  const restCount = restStops.filter((s) => s.type === 'rest').length

  return (
    <div className="fixed inset-0 z-0">
      <MapContainer
        center={MOROCCO_CENTER}
        zoom={DEFAULT_ZOOM}
        zoomControl={true}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        dragging={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url={isDarkMode
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        <MapUpdater
          ride={selectedRide}
          onRouteLoaded={setRouteData}
          onRestStopsLoaded={setRestStops}
        />

        {/* ===== ROUTE ===== */}
        {routePositions && routePositions.length >= 2 && (
          <>
            {/* Ombre */}
            <Polyline
              positions={routePositions}
              pathOptions={{
                color: '#1e1b4b',
                weight: 9,
                opacity: 0.12,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
            {/* Route principale */}
            <Polyline
              positions={routePositions}
              pathOptions={{
                color: '#5B60EE',
                weight: 5,
                opacity: 0.9,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
          </>
        )}

        {/* ===== MARKERS ===== */}
        {startCoords && (
          <Marker position={startCoords} icon={departureIcon} zIndexOffset={1000}>
            <Popup>
              <div style={{ textAlign: 'center', minWidth: '130px' }}>
                <strong style={{ color: '#5B60EE', fontSize: '13px' }}>🟣 Départ</strong>
                <br />
                <span style={{ fontSize: '13px' }}>
                  {selectedRide?.departure?.city || 'Point de départ'}
                </span>
                {routeData?.distanceKm && (
                  <><br /><span style={{ fontSize: '11px', color: '#888' }}>
                    {routeData.distanceKm} km de trajet
                  </span></>
                )}
              </div>
            </Popup>
          </Marker>
        )}

        {endCoords && (
          <Marker position={endCoords} icon={arrivalIcon} zIndexOffset={1000}>
            <Popup>
              <div style={{ textAlign: 'center', minWidth: '130px' }}>
                <strong style={{ color: '#EF4444', fontSize: '13px' }}>🔴 Arrivée</strong>
                <br />
                <span style={{ fontSize: '13px' }}>
                  {selectedRide?.arrival?.city || "Point d'arrivée"}
                </span>
                {routeData?.durationMinutes && (
                  <><br /><span style={{ fontSize: '11px', color: '#888' }}>
                    ~{hours}h{mins > 0 ? `${mins}min` : ''} de route
                  </span></>
                )}
              </div>
            </Popup>
          </Marker>
        )}

        {/* ===== STATIONS DE REPOS ===== */}
        {restStops.map((stop) => (
          <Marker
            key={stop.id}
            position={[stop.lat, stop.lng]}
            icon={stop.type === 'fuel' ? fuelIcon : restStopIcon}
          >
            <Popup>
              <div style={{ textAlign: 'center', minWidth: '110px' }}>
                <strong style={{ fontSize: '12px' }}>
                  {stop.type === 'fuel' ? '⛽ Station-service' : '☕ Aire de repos'}
                </strong>
                {stop.name && (
                  <><br /><span style={{ fontSize: '12px' }}>{stop.name}</span></>
                )}
                {stop.brand && stop.brand !== stop.name && (
                  <><br /><span style={{ fontSize: '11px', color: '#666' }}>{stop.brand}</span></>
                )}
                {stop.opening && (
                  <><br /><span style={{ fontSize: '10px', color: '#888' }}>🕐 {stop.opening}</span></>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* ===== BADGE INFO TRAJET ===== */}
      {routeData && (routeData.distanceKm || routeData.durationMinutes) && (
        <div style={{
          position: 'absolute', bottom: '24px', right: '24px', zIndex: 1000,
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
          borderRadius: '16px', padding: '12px 18px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.12)', border: '1px solid rgba(0,0,0,0.06)',
          display: 'flex', flexDirection: 'column', gap: '4px',
        }}>
          {routeData.distanceKm && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '14px' }}>🛣️</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>
                {routeData.distanceKm} km
              </span>
            </div>
          )}
          {routeData.durationMinutes && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '14px' }}>⏱️</span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                {hours > 0 ? `${hours}h${mins > 0 ? mins + 'min' : ''}` : `${mins}min`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ===== LÉGENDE STATIONS ===== */}
      {(fuelCount > 0 || restCount > 0) && (
        <div style={{
          position: 'absolute', bottom: '24px', left: '340px', zIndex: 1000,
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
          borderRadius: '12px', padding: '8px 14px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.06)',
          display: 'flex', gap: '12px', fontSize: '11px', color: '#475569',
        }}>
          {fuelCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              ⛽ {fuelCount} station{fuelCount > 1 ? 's' : ''}
            </span>
          )}
          {restCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              ☕ {restCount} aire{restCount > 1 ? 's' : ''} de repos
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default MapBackground
