import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon, HeartIcon } from './icons'

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60'

/** Photo-first property card (design.md property-card). */
export default function PropertyCard({ listing }) {
  const [saved, setSaved] = useState(false)
  const img = listing.images?.[0] || FALLBACK_IMG

  return (
    <Link to={`/listings/${listing._id}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-md bg-surface-soft">
        <img
          src={img}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG
          }}
        />
        {listing.avgRating >= 4.8 && listing.reviewCount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-canvas px-2.5 py-1 text-badge text-ink shadow-card">
            Guest favorite
          </span>
        )}
        <button
          type="button"
          aria-label="Save"
          onClick={(e) => {
            e.preventDefault()
            setSaved((v) => !v)
          }}
          className="absolute right-3 top-3 p-1"
        >
          <HeartIcon className="h-6 w-6" filled={saved} />
        </button>
      </div>

      <div className="mt-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-title-md text-ink">
            {listing.location?.city}, {listing.location?.country}
          </h3>
          {listing.reviewCount > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-body-sm text-ink">
              <StarIcon className="h-3.5 w-3.5" />
              {listing.avgRating.toFixed(2)}
            </span>
          )}
        </div>
        <p className="truncate text-body-sm text-muted">{listing.title}</p>
        <p className="mt-1.5 text-body-sm text-ink">
          <span className="font-semibold">${listing.pricePerNight}</span> night
        </p>
      </div>
    </Link>
  )
}
