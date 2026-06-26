import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useListing, useCreateListing, useUpdateListing } from '../hooks/useListings'
import { errorMessage } from '../lib/api'
import Spinner from '../components/Spinner'
import LocationPicker from '../components/LocationPicker'

const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Cabin', 'Cottage', 'Loft', 'Room']
const IMAGE_SLOTS = 5

const EMPTY = {
  title: '',
  description: '',
  images: Array(IMAGE_SLOTS).fill(''),
  pricePerNight: '',
  country: '',
  city: '',
  address: '',
  lat: null,
  lng: null,
  propertyType: 'Apartment',
  maxGuests: 2,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  amenitiesText: '',
}

// Fields validated on submit, in the order we focus the first offender.
const REQUIRED_ORDER = ['title', 'description', 'image0', 'pricePerNight', 'country', 'city']

export default function ListingForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { data: existing, isLoading } = useListing(id)
  const createListing = useCreateListing()
  const updateListing = useUpdateListing(id)

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEdit && existing) {
      const imgs = existing.images || []
      setForm({
        title: existing.title,
        description: existing.description,
        images: Array.from({ length: IMAGE_SLOTS }, (_, i) => imgs[i] || ''),
        pricePerNight: existing.pricePerNight,
        country: existing.location?.country || '',
        city: existing.location?.city || '',
        address: existing.location?.address || '',
        lat: existing.location?.lat ?? null,
        lng: existing.location?.lng ?? null,
        propertyType: existing.propertyType,
        maxGuests: existing.maxGuests,
        bedrooms: existing.bedrooms,
        beds: existing.beds,
        bathrooms: existing.bathrooms,
        amenitiesText: (existing.amenities || []).join(', '),
      })
    }
  }, [isEdit, existing])

  // Update a field and clear its error as the user fixes it.
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er))
  }
  const setImage = (i) => (e) => {
    setForm((f) => {
      const images = [...f.images]
      images[i] = e.target.value
      return { ...f, images }
    })
    if (i === 0) setErrors((er) => (er.image0 ? { ...er, image0: undefined } : er))
  }

  const validate = () => {
    const next = {}
    if (!form.title.trim()) next.title = 'Title is required'
    if (!form.description.trim()) next.description = 'Description is required'
    if (!form.images[0].trim()) next.image0 = 'At least the first image URL is required'
    if (!form.pricePerNight || Number(form.pricePerNight) < 1) next.pricePerNight = 'Enter a price of at least $1'
    if (!form.country.trim()) next.country = 'Country is required'
    if (!form.city.trim()) next.city = 'City is required'
    return next
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const v = validate()
    setErrors(v)
    if (Object.keys(v).length) {
      const firstKey = REQUIRED_ORDER.find((k) => v[k])
      const el = document.getElementById(firstKey)
      el?.focus()
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }

    const hasCoords = typeof form.lat === 'number' && typeof form.lng === 'number'
    const payload = {
      title: form.title,
      description: form.description,
      images: form.images.map((s) => s.trim()).filter(Boolean),
      pricePerNight: Number(form.pricePerNight),
      location: {
        country: form.country,
        city: form.city,
        address: form.address,
        ...(hasCoords ? { lat: form.lat, lng: form.lng } : {}),
      },
      propertyType: form.propertyType,
      maxGuests: Number(form.maxGuests),
      bedrooms: Number(form.bedrooms),
      beds: Number(form.beds),
      bathrooms: Number(form.bathrooms),
      amenities: form.amenitiesText.split(',').map((s) => s.trim()).filter(Boolean),
    }
    try {
      const listing = isEdit
        ? await updateListing.mutateAsync(payload)
        : await createListing.mutateAsync(payload)
      navigate(`/listings/${listing._id}`)
    } catch (err) {
      setError(errorMessage(err, 'Could not save listing'))
    }
  }

  if (isEdit && isLoading) return <Spinner />

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-6 text-display-sm text-ink">{isEdit ? 'Edit listing' : 'Add a new listing'}</h1>
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <p className="text-body-sm text-error">{error}</p>}

        <Field label="Title" error={errors.title}>
          <input id="title" value={form.title} onChange={set('title')} className={inputCls(errors.title)} />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea id="description" rows={4} value={form.description} onChange={set('description')} className={`${inputCls(errors.description)} h-auto py-2`} />
        </Field>

        <Field label="Photos — paste an image URL in each box (first one required)" error={errors.image0}>
          <div className="space-y-2">
            {form.images.map((url, i) => (
              <input
                key={i}
                id={i === 0 ? 'image0' : undefined}
                value={url}
                onChange={setImage(i)}
                placeholder={i === 0 ? 'https://images.unsplash.com/… (required)' : `Image ${i + 1} URL (optional)`}
                className={inputCls(i === 0 ? errors.image0 : undefined)}
              />
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Price per night ($)" error={errors.pricePerNight}>
            <input id="pricePerNight" type="number" min="1" value={form.pricePerNight} onChange={set('pricePerNight')} className={inputCls(errors.pricePerNight)} />
          </Field>
          <Field label="Property type">
            <select value={form.propertyType} onChange={set('propertyType')} className="field-input">
              {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Country" error={errors.country}>
            <input id="country" value={form.country} onChange={set('country')} className={inputCls(errors.country)} />
          </Field>
          <Field label="City" error={errors.city}>
            <input id="city" value={form.city} onChange={set('city')} className={inputCls(errors.city)} />
          </Field>
        </div>
        <Field label="Address (optional)">
          <input value={form.address} onChange={set('address')} className="field-input" />
        </Field>

        <Field label="Pin the exact location on the map (optional)">
          <LocationPicker
            value={typeof form.lat === 'number' && typeof form.lng === 'number' ? { lat: form.lat, lng: form.lng } : null}
            onChange={({ lat, lng }) => setForm((f) => ({ ...f, lat, lng }))}
            city={form.city}
            country={form.country}
          />
        </Field>

        <div className="grid grid-cols-4 gap-4">
          <Field label="Max guests">
            <input type="number" min="1" value={form.maxGuests} onChange={set('maxGuests')} className="field-input" />
          </Field>
          <Field label="Bedrooms">
            <input type="number" min="0" value={form.bedrooms} onChange={set('bedrooms')} className="field-input" />
          </Field>
          <Field label="Beds">
            <input type="number" min="0" value={form.beds} onChange={set('beds')} className="field-input" />
          </Field>
          <Field label="Baths">
            <input type="number" min="0" value={form.bathrooms} onChange={set('bathrooms')} className="field-input" />
          </Field>
        </div>

        <Field label="Amenities (comma separated)">
          <input value={form.amenitiesText} onChange={set('amenitiesText')} placeholder="Wifi, Kitchen, Pool" className="field-input" />
        </Field>

        <button type="submit" disabled={createListing.isPending || updateListing.isPending} className="btn-primary w-full">
          {isEdit ? 'Save changes' : 'Publish listing'}
        </button>
      </form>
    </div>
  )
}

const inputCls = (error) => `field-input${error ? ' field-input-error' : ''}`

function Field({ label, error, children }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {error && <p className="mt-1 text-body-sm text-error">{error}</p>}
    </div>
  )
}
