import { Link } from 'react-router-dom'
import { useMyTrips, useCancelBooking } from '../hooks/useBookings'
import Spinner from '../components/Spinner'

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

export default function MyTrips() {
  const { data: bookings, isLoading } = useMyTrips()
  const cancel = useCancelBooking()

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <h1 className="mb-6 text-display-sm text-ink">My trips</h1>

      {isLoading && <Spinner />}
      {bookings && bookings.length === 0 && (
        <p className="py-16 text-center text-body-md text-muted">
          No trips booked yet — time to start planning!
        </p>
      )}

      <div className="space-y-3">
        {bookings?.map((b) => (
          <div key={b._id} className="flex items-center gap-4 rounded-md border border-hairline p-3">
            <img
              src={b.listing?.images?.[0]}
              alt=""
              className="h-20 w-28 shrink-0 rounded-sm object-cover"
            />
            <div className="min-w-0 flex-1">
              <Link to={`/listings/${b.listing?._id}`} className="block truncate text-title-md text-ink hover:underline">
                {b.listing?.title || 'Listing'}
              </Link>
              <p className="text-body-sm text-muted">
                {b.listing?.location?.city}, {b.listing?.location?.country}
              </p>
              <p className="text-body-sm text-body">
                {fmt(b.checkIn)} → {fmt(b.checkOut)} · {b.guests} guest{b.guests !== 1 ? 's' : ''} · ${b.totalPrice}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-block rounded-full px-3 py-1 text-body-sm ${
                  b.status === 'cancelled' ? 'bg-surface-strong text-muted' : 'bg-surface-soft text-ink'
                }`}
              >
                {b.status}
              </span>
              {b.status === 'confirmed' && (
                <button
                  onClick={() => {
                    if (window.confirm('Cancel this booking?')) cancel.mutate(b._id)
                  }}
                  className="mt-2 block text-body-sm text-error underline"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
