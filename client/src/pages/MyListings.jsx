import { Link } from 'react-router-dom'
import { useMe } from '../hooks/useAuth'
import { useMyListings, useDeleteListing } from '../hooks/useListings'
import Spinner from '../components/Spinner'

export default function MyListings() {
  const { data: user } = useMe()
  const { data: listings, isLoading } = useMyListings(user?.id)
  const deleteListing = useDeleteListing()

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-display-sm text-ink">My listings</h1>
        <Link to="/host/listings/new" className="btn-primary">Add listing</Link>
      </div>

      {isLoading && <Spinner />}
      {listings && listings.length === 0 && (
        <p className="py-16 text-center text-body-md text-muted">
          You haven’t listed any places yet.
        </p>
      )}

      <div className="space-y-3">
        {listings?.map((l) => (
          <div key={l._id} className="flex items-center gap-4 rounded-md border border-hairline p-3">
            <img
              src={l.images?.[0]}
              alt=""
              className="h-20 w-28 shrink-0 rounded-sm object-cover"
            />
            <div className="min-w-0 flex-1">
              <Link to={`/listings/${l._id}`} className="block truncate text-title-md text-ink hover:underline">
                {l.title}
              </Link>
              <p className="text-body-sm text-muted">
                {l.location?.city}, {l.location?.country} · ${l.pricePerNight}/night
              </p>
            </div>
            <Link to={`/host/listings/${l._id}/edit`} className="btn-secondary h-10 px-4 text-body-sm">
              Edit
            </Link>
            <button
              onClick={() => {
                if (window.confirm('Delete this listing? This also removes its bookings and reviews.')) {
                  deleteListing.mutate(l._id)
                }
              }}
              className="h-10 rounded-sm border border-hairline px-4 text-body-sm text-error hover:bg-surface-soft"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
