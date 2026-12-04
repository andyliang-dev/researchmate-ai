
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'

import { LoaderCircle } from 'lucide-react'

import './button.css'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'

export type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize

  isLoading?: boolean
  fullWidth?: boolean

  leftIcon?: ReactNode
  rightIcon?: ReactNode

  children: ReactNode
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled = false,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const buttonClasses = [
      'ui-button',
      `ui-button--${variant}`,
      `ui-button--${size}`,
      fullWidth ? 'ui-button--full-width' : '',
      isLoading ? 'ui-button--loading' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        {...props}
      >
        {isLoading ? (
          <LoaderCircle
            className="ui-button__spinner"
            size={18}
            aria-hidden="true"
          />
        ) : (
          leftIcon && (
            <span className="ui-button__icon">
              {leftIcon}
            </span>
          )
        )}

        <span className="ui-button__label">
          {children}
        </span>

        {!isLoading && rightIcon && (
          <span className="ui-button__icon">
            {rightIcon}
          </span>
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'

export default Button
