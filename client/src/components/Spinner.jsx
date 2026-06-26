export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center py-20 text-body-sm text-muted">
      <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-hairline border-t-primary" />
      {label}
    </div>
  )
}
