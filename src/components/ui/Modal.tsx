
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'

import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

import './modal.css'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

type ModalProps = {
  open: boolean
  onClose: () => void

  title?: ReactNode
  description?: ReactNode
  ariaLabel?: string

  children: ReactNode
  footer?: ReactNode

  size?: ModalSize

  showCloseButton?: boolean
  closeOnOverlayClick?: boolean
  closeOnEscape?: boolean

  className?: string
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function Modal({
  open,
  onClose,
  title,
  description,
  ariaLabel,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  className = '',
}: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()

  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const hasDescription = Boolean(description)

  useEffect(() => {
    if (!open) return

    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    // Move focus into the modal when it opens.
    const focusTarget =
      closeButtonRef.current || dialogRef.current

    focusTarget?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscape) {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const dialog = dialogRef.current
      if (!dialog) return

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          FOCUSABLE_SELECTOR,
        ),
      ).filter(
        (element) =>
          element.offsetWidth > 0 ||
          element.offsetHeight > 0 ||
          element === document.activeElement,
      )

      if (focusableElements.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const firstElement = focusableElements[0]
      const lastElement =
        focusableElements[focusableElements.length - 1]

      if (
        event.shiftKey &&
        document.activeElement === firstElement
      ) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      document.body.style.overflow = previousOverflow

      // Return focus to the element that opened the modal.
      previouslyFocused?.focus()
    }
  }, [open, closeOnEscape, onClose])

  const handleOverlayClick = (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (
      closeOnOverlayClick &&
      event.target === event.currentTarget
    ) {
      onClose()
    }
  }

  const handleDialogKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) => {
    // Keep the dialog from accidentally submitting parent forms.
    if (event.key === 'Enter' && event.target === event.currentTarget) {
      event.preventDefault()
    }
  }

  if (!open) return null

  const modalClasses = [
    'ui-modal',
    `ui-modal--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return createPortal(
    <div
      className="ui-modal-overlay"
      onMouseDown={handleOverlayClick}
    >
      <div
        ref={dialogRef}
        className={modalClasses}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={
          hasDescription ? descriptionId : undefined
        }
        aria-label={!title ? ariaLabel || 'Dialog' : undefined}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
      >
        {/* Header */}
        {(title || description || showCloseButton) && (
          <div className="ui-modal__header">
            <div className="ui-modal__heading">
              {title && (
                <h2
                  className="ui-modal__title"
                  id={titleId}
                >
                  {title}
                </h2>
              )}

              {description && (
                <p
                  className="ui-modal__description"
                  id={descriptionId}
                >
                  {description}
                </p>
              )}
            </div>

            {showCloseButton && (
              <button
                ref={closeButtonRef}
                type="button"
                className="ui-modal__close"
                onClick={onClose}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}

        {/* Main content */}
        <div className="ui-modal__body">
          {children}
        </div>

        {/* Optional footer */}
        {footer && (
          <div className="ui-modal__footer">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export default Modal
