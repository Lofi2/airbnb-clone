import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import { listingPin } from '../lib/mapIcon'

const DEFAULT_CENTER = [20, 0] // world view when we have no coords yet
const DEFAULT_ZOOM = 2
const PLACED_ZOOM = 14

// Click anywhere on the map to drop / move the pin.
function ClickToPlace({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

// Imperatively recenter the map after a geocode or pin placement.
function Recenter({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, zoom)
  }, [center, zoom, map])
  return null
}

/**
 * Interactive map for the Add/Edit listing form: the host clicks to drop a pin
 * (or drags it) to mark the exact spot. "Find <city>" geocodes the typed city
 * via OpenStreetMap Nominatim to jump the map there first. Emits { lat, lng }
 * through onChange. Coordinates are optional — no pin until one is placed.
 */
export default function LocationPicker({ value, onChange, city, country }) {
  const hasCoords = value && typeof value.lat === 'number' && typeof value.lng === 'number'
  const initialCenter = useRef(hasCoords ? [value.lat, value.lng] : DEFAULT_CENTER).current
  const [center, setCenter] = useState(hasCoords ? [value.lat, value.lng] : null)
  const [geoStatus, setGeoStatus] = useState('') // '', 'loading', 'notfound', 'error'

  const place = (rawLat, rawLng) => {
    // Clamp/normalize to valid ranges so what the user sees matches what the
    // server accepts (it validates lat ∈ [-90,90], lng ∈ [-180,180]).
    const lat = Math.max(-90, Math.min(90, rawLat))
    const lng = ((((rawLng + 180) % 360) + 360) % 360) - 180
    setCenter([lat, lng])
    onChange({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) })
  }

  const geocode = async () => {
    if (!city?.trim()) return
    setGeoStatus('loading')
    try {
      const params = new URLSearchParams({ format: 'json', limit: '1', city: city.trim() })
      if (country?.trim()) params.set('country', country.trim())
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: { Accept: 'application/json' },
      })
      const data = await res.json()
      if (data?.length) {
        place(Number(data[0].lat), Number(data[0].lon))
        setGeoStatus('')
      } else {
        setGeoStatus('notfound')
      }
    } catch {
      setGeoStatus('error')
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-body-sm text-muted">
          {hasCoords || center ? 'Drag the pin or click the map to adjust' : 'Click the map to drop a pin'}
        </span>
        <button
          type="button"
          onClick={geocode}
          disabled={!city?.trim() || geoStatus === 'loading'}
          className="btn-tertiary text-body-sm disabled:cursor-not-allowed disabled:text-muted"
        >
          {geoStatus === 'loading' ? 'Locating…' : `Find ${city?.trim() || 'city'}`}
        </button>
      </div>

      <div className="h-72 w-full overflow-hidden rounded-md border border-hairline">
        <MapContainer center={initialCenter} zoom={center ? PLACED_ZOOM : DEFAULT_ZOOM} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickToPlace onPick={place} />
          <Recenter center={center} zoom={PLACED_ZOOM} />
          {center && (
            <Marker
              position={center}
              icon={listingPin}
              draggable
              eventHandlers={{
                dragend(e) {
                  const { lat, lng } = e.target.getLatLng()
                  place(lat, lng)
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      {geoStatus === 'notfound' && (
        <p className="text-body-sm text-error">Couldn’t find that city — click the map to place the pin manually.</p>
      )}
      {geoStatus === 'error' && (
        <p className="text-body-sm text-error">Map lookup failed (offline?) — click the map to place the pin manually.</p>
      )}
      {center && (
        <p className="text-body-sm text-muted">
          Pinned at {center[0].toFixed(4)}, {center[1].toFixed(4)}
        </p>
      )}
    </div>
  )
}
