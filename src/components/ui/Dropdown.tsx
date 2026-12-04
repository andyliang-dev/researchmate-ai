
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { Check, ChevronDown } from 'lucide-react'

import './dropdown.css'

export type DropdownItem = {
  id: string
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
  danger?: boolean
  selected?: boolean
  onSelect?: () => void
}

export type DropdownSeparator = {
  id: string
  type: 'separator'
}

export type DropdownMenuItem = DropdownItem | DropdownSeparator

export type DropdownAlign = 'start' | 'end'
export type DropdownSide = 'bottom' | 'top'

type DropdownProps = {
  trigger: ReactNode
  items: DropdownMenuItem[]

  ariaLabel?: string
  align?: DropdownAlign
  side?: DropdownSide

  disabled?: boolean
  closeOnSelect?: boolean
  showChevron?: boolean

  className?: string
}

function isSeparator(
  item: DropdownMenuItem,
): item is DropdownSeparator {
  return 'type' in item && item.type === 'separator'
}

function Dropdown({
  trigger,
  items,
  ariaLabel = 'Open menu',
  align = 'start',
  side = 'bottom',
  disabled = false,
  closeOnSelect = true,
  showChevron = false,
  className = '',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)

  const dropdownId = useId()

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const focusLastItemRef = useRef(false)

  const selectableItems = items.filter(
    (item): item is DropdownItem =>
      !isSeparator(item) && !item.disabled,
  )

  const openMenu = (focusLast = false) => {
    if (disabled) return

    focusLastItemRef.current = focusLast
    setIsOpen(true)
  }

  const closeMenu = () => {
    setIsOpen(false)
  }

  const handleSelect = (item: DropdownItem) => {
    if (item.disabled) return

    item.onSelect?.()

    if (closeOnSelect) {
      closeMenu()
      triggerRef.current?.focus()
    }
  }

  // Close when clicking outside the dropdown.
  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target

      if (
        target instanceof Node &&
        !rootRef.current?.contains(target)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener(
      'pointerdown',
      handlePointerDown,
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handlePointerDown,
      )
    }
  }, [isOpen])

  // Move keyboard focus into the menu when it opens.
  useEffect(() => {
    if (!isOpen) return

    const frame = requestAnimationFrame(() => {
      const lastIndex = selectableItems.length - 1

      if (focusLastItemRef.current) {
        itemRefs.current[lastIndex]?.focus()
      } else {
        itemRefs.current[0]?.focus()
      }

      focusLastItemRef.current = false
    })

    return () => cancelAnimationFrame(frame)
  }, [isOpen, selectableItems.length])

  const handleKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
  ) => {
    if (selectableItems.length === 0) return

    const currentIndex = itemRefs.current.findIndex(
      (item) => item === document.activeElement,
    )

    const lastIndex = selectableItems.length - 1

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault()

        const nextIndex =
          currentIndex >= lastIndex ? 0 : currentIndex + 1

        itemRefs.current[nextIndex]?.focus()
        break
      }

      case 'ArrowUp': {
        event.preventDefault()

        const previousIndex =
          currentIndex <= 0 ? lastIndex : currentIndex - 1

        itemRefs.current[previousIndex]?.focus()
        break
      }

      case 'Home': {
        event.preventDefault()
        itemRefs.current[0]?.focus()
        break
      }

      case 'End': {
        event.preventDefault()
        itemRefs.current[lastIndex]?.focus()
        break
      }

      case 'Escape': {
        event.preventDefault()
        closeMenu()
        triggerRef.current?.focus()
        break
      }

      case 'Tab': {
        closeMenu()
        break
      }
    }
  }

  const handleTriggerKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openMenu()
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu(true)
    }
  }

  const dropdownClasses = [
    'ui-dropdown',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={rootRef}
      className={dropdownClasses}
    >
      <button
        ref={triggerRef}
        type="button"
        className="ui-dropdown__trigger"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={`${dropdownId}-menu`}
        disabled={disabled}
        onClick={() => setIsOpen((previous) => !previous)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="ui-dropdown__trigger-content">
          {trigger}
        </span>

        {showChevron && (
          <ChevronDown
            className={`ui-dropdown__chevron ${
              isOpen ? 'ui-dropdown__chevron--open' : ''
            }`}
            size={15}
            aria-hidden="true"
          />
        )}
      </button>

      {isOpen && (
        <div
          id={`${dropdownId}-menu`}
          className={[
            'ui-dropdown__menu',
            `ui-dropdown__menu--${align}`,
            `ui-dropdown__menu--${side}`,
          ].join(' ')}
          role="menu"
          aria-label={ariaLabel}
          onKeyDown={handleKeyDown}
        >
          {items.map((item) => {
            if (isSeparator(item)) {
              return (
                <div
                  key={item.id}
                  className="ui-dropdown__separator"
                  role="separator"
                />
              )
            }

            const selectableIndex = selectableItems.findIndex(
              (selectableItem) => selectableItem.id === item.id,
            )

            return (
              <button
                key={item.id}
                ref={(element) => {
                  if (selectableIndex >= 0) {
                    itemRefs.current[selectableIndex] = element
                  }
                }}
                type="button"
                className={[
                  'ui-dropdown__item',
                  item.danger
                    ? 'ui-dropdown__item--danger'
                    : '',
                  item.selected
                    ? 'ui-dropdown__item--selected'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                role="menuitem"
                disabled={item.disabled}
                tabIndex={-1}
                onClick={() => handleSelect(item)}
              >
                {item.icon && (
                  <span className="ui-dropdown__item-icon">
                    {item.icon}
                  </span>
                )}

                <span className="ui-dropdown__item-label">
                  {item.label}
                </span>

                {item.selected && (
                  <Check
                    className="ui-dropdown__item-check"
                    size={15}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Dropdown
