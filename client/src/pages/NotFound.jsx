import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-content px-6 py-24 text-center">
      <h1 className="text-display-xl text-ink">Page not found</h1>
      <p className="mt-2 text-body-md text-muted">The page you’re looking for doesn’t exist.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  )
}
