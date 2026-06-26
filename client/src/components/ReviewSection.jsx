import { useState } from 'react'
import { useMe } from '../hooks/useAuth'
import { useReviews, useCreateReview, useDeleteReview } from '../hooks/useReviews'
import { errorMessage } from '../lib/api'
import { StarIcon } from './icons'

export default function ReviewSection({ listingId }) {
  const { data: user } = useMe()
  const { data: reviews = [], isLoading } = useReviews(listingId)
  const createReview = useCreateReview(listingId)
  const deleteReview = useDeleteReview(listingId)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  const alreadyReviewed = user && reviews.some((r) => r.author?._id === user.id)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await createReview.mutateAsync({ rating: Number(rating), comment })
      setComment('')
      setRating(5)
    } catch (err) {
      setError(errorMessage(err, 'Could not post review'))
    }
  }

  return (
    <section className="border-t border-hairline py-8">
      <h2 className="mb-6 text-display-md text-ink">
        Reviews {reviews.length > 0 && <span className="text-muted">· {reviews.length}</span>}
      </h2>

      {isLoading && <p className="text-body-sm text-muted">Loading reviews…</p>}

      {reviews.length === 0 && !isLoading && (
        <p className="text-body-md text-muted">No reviews yet. Be the first to share your stay.</p>
      )}

      <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2">
        {reviews.map((r) => (
          <div key={r._id}>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-on-primary">
                {r.author?.name?.charAt(0).toUpperCase() || '?'}
              </span>
              <div>
                <p className="text-body-sm font-semibold text-ink">{r.author?.name || 'Guest'}</p>
                <p className="text-caption-sm text-muted">
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1 text-ink">
              {Array.from({ length: r.rating }).map((_, i) => (
                <StarIcon key={i} className="h-3.5 w-3.5" />
              ))}
            </div>
            <p className="mt-1 text-body-md text-body">{r.comment}</p>
            {user && r.author?._id === user.id && (
              <button
                onClick={() => deleteReview.mutate(r._id)}
                className="mt-1 text-body-sm text-muted underline"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add review */}
      {user && !alreadyReviewed && (
        <form onSubmit={submit} className="mt-8 max-w-xl rounded-md border border-hairline p-4">
          <h3 className="mb-3 text-title-md text-ink">Leave a review</h3>
          {error && <p className="mb-2 text-body-sm text-error">{error}</p>}
          <label className="field-label">Rating</label>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="field-input mb-3"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>
            ))}
          </select>
          <label className="field-label">Comment</label>
          <textarea
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="field-input mb-3 h-auto py-2"
            placeholder="Share details of your stay…"
          />
          <button type="submit" disabled={createReview.isPending} className="btn-primary">
            {createReview.isPending ? 'Posting…' : 'Post review'}
          </button>
        </form>
      )}

      {user && alreadyReviewed && (
        <p className="mt-6 text-body-sm text-muted">You’ve already reviewed this place.</p>
      )}
    </section>
  )
}
