import { GlobeIcon } from './icons'

const COLUMNS = [
  { head: 'Support', links: ['Help Center', 'AirCover', 'Anti-discrimination', 'Cancellation options'] },
  { head: 'Hosting', links: ['Airbnb your home', 'AirCover for Hosts', 'Hosting resources', 'Community forum'] },
  { head: 'Airbnb', links: ['Newsroom', 'New features', 'Careers', 'Investors'] },
]

export default function Footer() {
  return (
    <footer className="mt-section border-t border-hairline bg-canvas">
      <div className="mx-auto max-w-content px-6 py-12">
        <div className="grid grid-cols-1 gap-8 tablet:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.head}>
              <h3 className="mb-3 text-title-sm text-ink">{col.head}</h3>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-body-sm text-body hover:underline">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Legal band */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-hairline pt-6 text-caption-sm text-muted tablet:flex-row tablet:items-center">
          <span>© 2026 Airbnb Clone · A MERN student project</span>
          <div className="flex items-center gap-2">
            <GlobeIcon className="h-4 w-4" />
            <span>English (US)</span>
            <span className="px-2">$ USD</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
