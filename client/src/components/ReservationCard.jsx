import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMe } from '../hooks/useAuth'
import { useCreateBooking } from '../hooks/useBookings'
import { errorMessage } from '../lib/api'

const MS_PER_DAY = 1000 * 60 * 60 * 24

/** Sticky right-rail booking widget (design.md reservation-card). */
export default function ReservationCard({ listing }) {
  const { data: user } = useMe()
  const navigate = useNavigate()
  const createBooking = useCreateBooking()

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0
    const diff = (new Date(checkOut) - new Date(checkIn)) / MS_PER_DAY
    return diff > 0 ? Math.round(diff) : 0
  }, [checkIn, checkOut])

  // Phase 1 has no payments (ADR 0007); the total the guest sees must match what
  // the server persists: nights * pricePerNight. No invented fees.
  const total = nights * listing.pricePerNight

  const reserve = async () => {
    setError('')
    if (!user) return navigate('/login', { state: { from: `/listings/${listing._id}` } })
    try {
      await createBooking.mutateAsync({
        listing: listing._id,
        checkIn,
        checkOut,
        guests: Number(guests),
      })
      setDone(true)
    } catch (err) {
      setError(errorMessage(err, 'Could not complete booking'))
    }
  }

  if (done) {
    return (
      <div className="rounded-md border border-hairline p-6 shadow-card">
        <h3 className="text-display-sm text-ink">Booking confirmed 🎉</h3>
        <p className="mt-2 text-body-sm text-muted">
          {nights} night{nights !== 1 ? 's' : ''} · ${total} total
        </p>
        <button onClick={() => navigate('/trips')} className="btn-primary mt-4 w-full">
          View my trips
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-md border border-hairline p-6 shadow-card">
      <p className="text-display-md text-ink">
        ${listing.pricePerNight} <span className="text-body-md font-normal text-muted">night</span>
      </p>

      <div className="mt-4 overflow-hidden rounded-sm border border-hairline">
        <div className="grid grid-cols-2">
          <label className="border-r border-hairline p-3">
            <span className="block text-uppercase-tag uppercase text-ink">Check-in</span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="mt-1 w-full bg-transparent text-body-sm text-ink focus:outline-none"
            />
          </label>
          <label className="p-3">
            <span className="block text-uppercase-tag uppercase text-ink">Check-out</span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 w-full bg-transparent text-body-sm text-ink focus:outline-none"
            />
          </label>
        </div>
        <label className="block border-t border-hairline p-3">
          <span className="block text-uppercase-tag uppercase text-ink">Guests</span>
          <input
            type="number"
            min="1"
            max={listing.maxGuests}
            value={guests}
            onChange={(e) => {
              const v = e.target.value
              setGuests(v === '' ? '' : Math.min(Number(v), listing.maxGuests))
            }}
            className="mt-1 w-full bg-transparent text-body-sm text-ink focus:outline-none"
          />
        </label>
      </div>

      {error && <p className="mt-3 text-body-sm text-error">{error}</p>}

      <button
        onClick={reserve}
        disabled={createBooking.isPending}
        className="btn-primary mt-4 w-full"
      >
        {createBooking.isPending ? 'Reserving…' : 'Reserve'}
      </button>

      {nights > 0 && (
        <div className="mt-4 space-y-2 text-body-sm text-body">
          <Row label={`$${listing.pricePerNight} × ${nights} night${nights !== 1 ? 's' : ''}`} value={`$${total}`} />
          <div className="mt-2 flex justify-between border-t border-hairline pt-3 font-semibold text-ink">
            <span>Total</span>
            <span>${total}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="underline">{label}</span>
      <span>{value}</span>
    </div>
  )
}
