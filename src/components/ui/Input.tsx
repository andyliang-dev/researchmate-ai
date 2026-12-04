
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'

import './input.css'

export type InputSize = 'sm' | 'md' | 'lg'

type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size'
> & {
  label?: string
  hint?: string
  error?: string

  size?: InputSize
  fullWidth?: boolean

  leftIcon?: ReactNode
  rightIcon?: ReactNode

  wrapperClassName?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      size = 'md',
      fullWidth = true,
      leftIcon,
      rightIcon,
      wrapperClassName = '',
      className = '',
      id,
      disabled,
      readOnly,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId()

    const inputId = id || generatedId
    const hintId = `${inputId}-hint`
    const errorId = `${inputId}-error`

    const describedBy = [
      hint ? hintId : undefined,
      error ? errorId : undefined,
      props['aria-describedby'],
    ]
      .filter(Boolean)
      .join(' ') || undefined

    const wrapperClasses = [
      'ui-input-wrapper',
      fullWidth ? 'ui-input-wrapper--full-width' : '',
      wrapperClassName,
    ]
      .filter(Boolean)
      .join(' ')

    const fieldClasses = [
      'ui-input-field',
      `ui-input-field--${size}`,
      leftIcon ? 'ui-input-field--has-left-icon' : '',
      rightIcon ? 'ui-input-field--has-right-icon' : '',
      error ? 'ui-input-field--error' : '',
      disabled ? 'ui-input-field--disabled' : '',
      readOnly ? 'ui-input-field--readonly' : '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={wrapperClasses}>
        {label && (
          <label
            className="ui-input-label"
            htmlFor={inputId}
          >
            {label}

            {required && (
              <span
                className="ui-input-required"
                aria-hidden="true"
              >
                *
              </span>
            )}
          </label>
        )}

        <div className={fieldClasses}>
          {leftIcon && (
            <span
              className="ui-input-icon ui-input-icon--left"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={`ui-input ${className}`}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...props}
          />

          {rightIcon && (
            <span
              className="ui-input-icon ui-input-icon--right"
              aria-hidden="true"
            >
              {rightIcon}
            </span>
          )}
        </div>

        {hint && !error && (
          <p
            className="ui-input-hint"
            id={hintId}
          >
            {hint}
          </p>
        )}

        {error && (
          <p
            className="ui-input-error"
            id={errorId}
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'

export default Input
