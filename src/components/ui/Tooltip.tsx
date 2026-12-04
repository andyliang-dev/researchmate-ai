
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import './tooltip.css'

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right'
export type TooltipAlign = 'start' | 'center' | 'end'

type TooltipProps = {
  content: ReactNode
  children: ReactNode

  side?: TooltipSide
  align?: TooltipAlign

  delay?: number
  disabled?: boolean

  className?: string
}

function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  delay = 300,
  disabled = false,
  className = '',
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)

  const tooltipId = useId()
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearShowTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const showTooltip = () => {
    if (disabled || !content) return

    clearShowTimeout()

    timeoutRef.current = setTimeout(() => {
      setIsVisible(true)
    }, delay)
  }

  const hideTooltip = () => {
    clearShowTimeout()
    setIsVisible(false)
  }

  useEffect(() => {
    return () => {
      clearShowTimeout()
    }
  }, [])

  const tooltipClasses = [
    'ui-tooltip__content',
    `ui-tooltip__content--${side}`,
    `ui-tooltip__content--${align}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span
      className="ui-tooltip"
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}

      {!disabled && content && (
        <span
          id={tooltipId}
          className={tooltipClasses}
          role="tooltip"
          data-visible={isVisible}
          aria-hidden={!isVisible}
        >
          {content}
        </span>
      )}
    </span>
  )
}

export default Tooltip
