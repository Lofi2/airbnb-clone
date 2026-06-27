import { useState } from 'react'
import { SearchIcon, CloseIcon } from './icons'
import { useDestinations } from '../hooks/useListings'

/**
 * The signature pill search bar (design.md search-bar-pill + search-orb).
 * Tablet+: a horizontal pill split into Where / When / Who segments by
 * hairlines, each highlighting on hover, terminated by a circular Rausch orb.
 * Mobile: the segments stack full-width with a full-width Search button, so
 * nothing truncates. Calls onSearch({ destination, checkIn, checkOut, guests }).
 *
 * The "Where" field autocompletes from real listing destinations, matching by
 * city OR country, so typing a country still surfaces suggestions and results.
 */
export default function SearchBar({ onSearch, initial = {} }) {
  const [destination, setDestination] = useState(initial.destination || '')
  const [checkIn, setCheckIn] = useState(initial.checkIn || '')
  const [checkOut, setCheckOut] = useState(initial.checkOut || '')
  const [guests, setGuests] = useState(initial.guests || '')
  const [open, setOpen] = useState(false)

  const today = new Date().toISOString().slice(0, 10)
  const { data: destinations } = useDestinations()

  const term = destination.trim().toLowerCase()
  const matches = (destinations || []).filter((d) =>
    term
      ? d.city.toLowerCase().includes(term) || d.country.toLowerCase().includes(term)
      : true
  )
  const suggestions = matches.slice(0, 6)

  const run = (value) => {
    setOpen(false)
    onSearch({ destination: value.trim(), checkIn, checkOut, guests })
  }

  const submit = (e) => {
    e.preventDefault()
    run(destination)
  }

  const pick = (d) => {
    setDestination(d.city)
    run(d.city)
  }

  // True once the user has anything entered/applied — drives the clear (✕) button.
  const hasQuery = Boolean(destination || checkIn || checkOut || guests)

  // Wipe every field and reset the page to the full listing (onSearch with no
  // filters → Home shows all listings again).
  const clear = () => {
    setDestination('')
    setCheckIn('')
    setCheckOut('')
    setGuests('')
    setOpen(false)
    onSearch({ destination: '', checkIn: '', checkOut: '', guests: '' })
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto flex w-full max-w-4xl flex-col gap-2 rounded-xl border border-hairline bg-canvas p-3 shadow-card tablet:flex-row tablet:items-center tablet:gap-0 tablet:rounded-full tablet:p-2"
    >
      <Segment label="Where">
        <input
          value={destination}
          onChange={(e) => {
            setDestination(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          // Delay so a suggestion click registers before the dropdown closes.
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search destinations"
          autoComplete="off"
          className="w-full bg-transparent text-body-sm text-ink placeholder:text-muted focus:outline-none"
        />
        {open && suggestions.length > 0 && (
          <ul className="absolute left-0 top-full z-20 mt-2 w-64 max-w-[80vw] overflow-hidden rounded-md border border-hairline bg-canvas py-1 text-left shadow-card">
            {suggestions.map((d) => (
              <li key={`${d.city}-${d.country}`}>
                <button
                  type="button"
                  // onMouseDown fires before the input's onBlur, so the pick lands.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(d)}
                  className="flex w-full items-center gap-2 px-4 py-2 text-body-sm text-ink hover:bg-surface-soft"
                >
                  <SearchIcon className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="truncate">
                    {d.city}, <span className="text-muted">{d.country}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Segment>
      <Divider />
      <Segment label="Check in">
        <input
          type="date"
          min={today}
          value={checkIn}
          onChange={(e) => {
            setCheckIn(e.target.value)
            // Keep checkout valid relative to a newly chosen checkin.
            if (checkOut && e.target.value && checkOut <= e.target.value) setCheckOut('')
          }}
          className="w-full bg-transparent text-body-sm text-muted [color-scheme:light] focus:text-ink focus:outline-none"
        />
      </Segment>
      <Divider />
      <Segment label="Check out">
        <input
          type="date"
          min={checkIn || today}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="w-full bg-transparent text-body-sm text-muted [color-scheme:light] focus:text-ink focus:outline-none"
        />
      </Segment>
      <Divider />
      <Segment label="Who">
        <input
          type="number"
          min="1"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          placeholder="Add guests"
          className="w-full bg-transparent text-body-sm text-ink placeholder:text-muted focus:outline-none"
        />
      </Segment>

      {/* Clear (✕): appears once there's a query; resets to the full listing. */}
      {hasQuery && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-hairline px-4 text-button-md text-ink transition-colors hover:bg-surface-soft tablet:ml-2 tablet:w-12 tablet:px-0"
        >
          <CloseIcon className="h-4 w-4" />
          <span className="tablet:hidden">Clear search</span>
        </button>
      )}

      <button
        type="submit"
        aria-label="Search"
        className="flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 text-button-md text-on-primary transition-colors hover:bg-primary-active tablet:ml-2 tablet:w-12 tablet:px-0"
      >
        <SearchIcon className="h-4 w-4" />
        <span className="tablet:hidden">Search</span>
      </button>
    </form>
  )
}

function Segment({ label, children }) {
  return (
    <div className="relative min-w-0 flex-1 rounded-md px-4 py-1.5 text-left transition-colors hover:bg-surface-soft tablet:rounded-full tablet:px-6">
      <div className="text-caption text-ink">{label}</div>
      {children}
    </div>
  )
}

// Vertical hairline between segments on tablet+, hidden when fields stack on mobile.
function Divider() {
  return <div className="hidden h-8 w-px shrink-0 bg-hairline tablet:block" />
}
