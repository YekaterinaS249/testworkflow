import { useState, type InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: string
  error?: string
  testId: string
}

/**
 * Поле формы. data-testid:
 *   {testId}-input, {testId}-error, {testId}-toggle (для паролей)
 */
export function Field({ label, name, error, testId, type = 'text', ...rest }: Props) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  const id = `field-${name}`
  return (
    <div className={`field ${error ? 'field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="field__control">
        <input
          id={id}
          name={name}
          type={isPassword && show ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          data-testid={`${testId}-input`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
            data-testid={`${testId}-toggle`}
          >
            {show ? 'Скрыть' : 'Показать'}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert" data-testid={`${testId}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
