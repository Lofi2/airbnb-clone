import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { listingPin } from '../lib/mapIcon'

/**
 * Read-only map for the listing detail page ("Where you'll be").
 * Shows a single Rausch pin at the listing's exact coordinates on OSM tiles.
 * Render only when lat/lng exist (older listings may have none).
 */
export default function ListingMap({ lat, lng, zoom = 14 }) {
  return (
    <div className="h-72 w-full overflow-hidden rounded-md border border-hairline">
      <MapContainer
        center={[lat, lng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lng]} icon={listingPin} />
      </MapContainer>
    </div>
  )
}
