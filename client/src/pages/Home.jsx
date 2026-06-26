import { useState } from 'react'
import SearchBar from '../components/SearchBar'
import PropertyCard from '../components/PropertyCard'
import Spinner from '../components/Spinner'
import { useListings } from '../hooks/useListings'

const CATEGORIES = ['All', 'Apartment', 'House', 'Villa', 'Cabin', 'Cottage', 'Loft', 'Room']

export default function Home() {
  const [filters, setFilters] = useState({})
  const [category, setCategory] = useState('All')

  const query = { ...filters }
  if (category !== 'All') query.propertyType = category

  const { data, isLoading, isError } = useListings(query)

  const handleSearch = ({ destination, checkIn, checkOut, guests }) => {
    const next = {}
    if (destination) next.destination = destination
    // Only filter by dates when a full, valid range is chosen.
    if (checkIn && checkOut && checkIn < checkOut) {
      next.checkIn = checkIn
      next.checkOut = checkOut
    }
    if (guests) next.guests = guests
    setFilters(next)
  }

  return (
    <div>
      {/* Hero band with the pill search bar */}
      <section className="border-b border-hairline px-6 pb-10 pt-12">
        <div className="mx-auto max-w-content text-center">
          <h1 className="mb-1 text-display-xl text-ink">Inspiration for future getaways</h1>
          <p className="mb-7 text-body-md text-muted">Find a place you’ll love, anywhere in the world</p>
          <SearchBar onSearch={handleSearch} initial={filters} />
        </div>
      </section>

      {/* Category strip */}
      <div className="mx-auto max-w-content px-6 pt-6">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-xl px-4 py-2 text-button-sm transition-colors ${
                category === c ? 'bg-ink text-on-primary' : 'bg-surface-soft text-ink hover:bg-surface-strong'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Listings grid */}
      <section className="mx-auto max-w-content px-6 py-8">
        {isLoading && <Spinner />}
        {isError && <p className="py-10 text-center text-body-md text-error">Couldn’t load listings.</p>}
        {data && data.items.length === 0 && (
          <p className="py-16 text-center text-body-md text-muted">No places match your search yet.</p>
        )}
        {data && data.items.length > 0 && (
          <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-4">
            {data.items.map((listing) => (
              <PropertyCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
