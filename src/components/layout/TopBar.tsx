
import {
  Search,
  CircleHelp,
  Upload,
  Menu,
  ChevronRight,
  Home,
} from 'lucide-react'

import type { BreadcrumbItem } from './AppLayout'

import './top-bar.css'

type TopBarProps = {
  breadcrumbs?: BreadcrumbItem[]
  onMenuClick?: () => void
  onSearchClick?: () => void
  onHelpClick?: () => void
  onUploadClick?: () => void
}

function TopBar({
  breadcrumbs = [{ label: 'Workspace' }],
  onMenuClick,
  onSearchClick,
  onHelpClick,
  onUploadClick,
}: TopBarProps) {
  return (
    <header className="top-bar">
      {/* Mobile menu */}
      <button
        className="top-bar__menu-button"
        type="button"
        aria-label="Open navigation menu"
        onClick={onMenuClick}
      >
        <Menu size={20} />
      </button>

      {/* Breadcrumb navigation */}
      <nav className="top-bar__breadcrumbs" aria-label="Breadcrumb">
        {breadcrumbs.map((item, index) => {
          const isLast = index === breadcrumbs.length - 1

          return (
            <div
              className="top-bar__breadcrumb-item"
              key={`${item.label}-${index}`}
            >
              {index === 0 && (
                <Home
                  className="top-bar__home-icon"
                  size={15}
                  aria-hidden="true"
                />
              )}

              {item.href && !isLast ? (
                <a
                  href={item.href}
                  className="top-bar__breadcrumb-link"
                >
                  {item.label}
                </a>
              ) : (
                <span
                  className={
                    isLast
                      ? 'top-bar__breadcrumb-current'
                      : 'top-bar__breadcrumb-label'
                  }
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}

              {!isLast && (
                <ChevronRight
                  className="top-bar__breadcrumb-separator"
                  size={14}
                  aria-hidden="true"
                />
              )}
            </div>
          )
        })}
      </nav>

      {/* Right-side actions */}
      <div className="top-bar__actions">
        <button
          className="top-bar__action-button"
          type="button"
          aria-label="Search"
          title="Search"
          onClick={onSearchClick}
        >
          <Search size={18} />
        </button>

        <button
          className="top-bar__action-button"
          type="button"
          aria-label="Help"
          title="Help"
          onClick={onHelpClick}
        >
          <CircleHelp size={18} />
        </button>

        <button
          className="top-bar__upload-button"
          type="button"
          onClick={onUploadClick}
        >
          <Upload size={16} />
          <span>Upload</span>
        </button>
      </div>
    </header>
  )
}

export default TopBar
