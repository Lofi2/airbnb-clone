import { useParams } from 'react-router-dom'
import { useListing } from '../hooks/useListings'
import { useMe } from '../hooks/useAuth'
import Spinner from '../components/Spinner'
import ReservationCard from '../components/ReservationCard'
import ReviewSection from '../components/ReviewSection'
import ListingMap from '../components/ListingMap'
import { StarIcon, Laurel } from '../components/icons'

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=70'

export default function ListingDetail() {
  const { id } = useParams()
  const { data: listing, isLoading, isError } = useListing(id)
  const { data: user } = useMe()

  if (isLoading) return <Spinner />
  if (isError || !listing)
    return <p className="py-20 text-center text-body-md text-error">Listing not found.</p>

  const images = listing.images?.length ? listing.images : [FALLBACK_IMG]
  const isOwner = user && listing.host?._id === user.id

  return (
    <div className="mx-auto max-w-listing px-6 py-8">
      <h1 className="text-display-lg text-ink">{listing.title}</h1>
      <p className="mt-1 flex items-center gap-2 text-body-sm text-ink">
        {listing.reviewCount > 0 && (
          <span className="flex items-center gap-1">
            <StarIcon className="h-3.5 w-3.5" />
            {listing.avgRating.toFixed(2)} · {listing.reviewCount} review
            {listing.reviewCount !== 1 ? 's' : ''} ·
          </span>
        )}
        <span className="underline">
          {listing.location?.city}, {listing.location?.country}
        </span>
      </p>

      {/* Photo banner — layout adapts to how many photos the host actually added */}
      <PhotoGallery images={images} title={listing.title} />

      {/* Two-column body */}
      <div className="mt-8 grid grid-cols-1 gap-10 desktop:grid-cols-3">
        <div className="desktop:col-span-2">
          {/* Rating display card — the loud 64px moment, flanked by laurels */}
          {listing.reviewCount > 0 && (
            <div className="mb-6 rounded-md border border-hairline px-6 py-6 text-center">
              <p className="mb-1 text-title-md text-ink">Guest favorite</p>
              <p className="mx-auto mb-3 max-w-xs text-body-sm text-muted">
                One of the most loved homes on Airbnb, according to guests
              </p>
              <div className="flex items-center justify-center gap-2 text-ink">
                <Laurel className="h-16 w-5" side="left" />
                <span className="text-rating-display text-ink">{listing.avgRating.toFixed(2)}</span>
                <Laurel className="h-16 w-5" side="right" />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 border-b border-hairline pb-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-lg font-semibold text-on-primary">
              {listing.host?.name?.charAt(0).toUpperCase() || 'H'}
            </span>
            <div>
              <p className="text-title-md text-ink">Hosted by {listing.host?.name}</p>
              <p className="text-body-sm text-muted capitalize">
                {listing.propertyType} · {listing.maxGuests} guests · {listing.bedrooms} bedrooms ·{' '}
                {listing.beds} beds · {listing.bathrooms} baths
              </p>
            </div>
          </div>

          <p className="whitespace-pre-line py-6 text-body-md text-body">{listing.description}</p>

          {listing.amenities?.length > 0 && (
            <div className="border-t border-hairline py-6">
              <h2 className="mb-4 text-display-md text-ink">What this place offers</h2>
              <ul className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
                {listing.amenities.map((a) => (
                  <li key={a} className="py-1 text-body-md text-body">• {a}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Reservation rail */}
        <div className="desktop:col-span-1">
          <div className="desktop:sticky desktop:top-28">
            {isOwner ? (
              <div className="rounded-md border border-hairline p-6 shadow-card">
                <p className="text-body-md text-ink">This is your listing.</p>
                <p className="mt-1 text-body-sm text-muted">You can’t book your own place.</p>
              </div>
            ) : (
              <ReservationCard listing={listing} />
            )}
          </div>
        </div>
      </div>

      {/* Where you'll be — only when the listing has exact coordinates */}
      {Number.isFinite(listing.location?.lat) && Number.isFinite(listing.location?.lng) && (
        <section className="border-t border-hairline py-8">
          <h2 className="mb-2 text-display-md text-ink">Where you’ll be</h2>
          <p className="mb-4 text-body-md text-body">
            {listing.location.city}, {listing.location.country}
          </p>
          <ListingMap lat={listing.location.lat} lng={listing.location.lng} />
        </section>
      )}

      <ReviewSection listingId={listing._id} />
    </div>
  )
}

// Photo banner that adapts to the real photo count, so a single URL fills the
// space nicely instead of being repeated across empty tiles.
function PhotoGallery({ images, title }) {
  const onErr = (e) => (e.currentTarget.src = FALLBACK_IMG)
  const img = (src, key, className) => (
    <img key={key} src={src} alt={key === 0 ? title : ''} className={`w-full object-cover ${className}`} onError={onErr} />
  )

  if (images.length === 1) {
    return <div className="mt-4 overflow-hidden rounded-md">{img(images[0], 0, 'aspect-[16/9]')}</div>
  }

  if (images.length === 2) {
    return (
      <div className="mt-4 grid grid-cols-1 gap-2 overflow-hidden rounded-md tablet:grid-cols-2">
        {img(images[0], 0, 'aspect-[4/3]')}
        {img(images[1], 1, 'aspect-[4/3]')}
      </div>
    )
  }

  if (images.length === 3) {
    return (
      <div className="mt-4 grid grid-cols-1 gap-2 overflow-hidden rounded-md tablet:grid-cols-3">
        {img(images[0], 0, 'aspect-[4/3] tablet:col-span-2 tablet:row-span-2 tablet:aspect-auto tablet:h-full')}
        {img(images[1], 1, 'aspect-[4/3]')}
        {img(images[2], 2, 'aspect-[4/3]')}
      </div>
    )
  }

  if (images.length === 4) {
    return (
      <div className="mt-4 grid grid-cols-2 gap-2 overflow-hidden rounded-md">
        {images.map((src, i) => img(src, i, 'aspect-[4/3]'))}
      </div>
    )
  }

  // 5+ photos: signature hero on the left + a 2×2 grid of the next four.
  return (
    <div className="mt-4 grid grid-cols-1 gap-2 overflow-hidden rounded-md tablet:grid-cols-2">
      {img(images[0], 0, 'aspect-[4/3] tablet:row-span-2 tablet:h-full tablet:aspect-auto')}
      <div className="hidden grid-cols-2 gap-2 tablet:grid">
        {images.slice(1, 5).map((src, i) => img(src, i + 1, 'aspect-[4/3]'))}
      </div>
    </div>
  )
}
