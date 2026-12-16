import { useEffect, type ReactNode } from 'react'

type Props = { title: string; onClose: () => void; children: ReactNode; testId: string }

export function Modal({ title, onClose, children, testId }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose} data-testid={`${testId}-backdrop`}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${testId}-title`}
        onClick={(e) => e.stopPropagation()}
        data-testid={testId}
      >
        <div className="modal__header">
          <h2 id={`${testId}-title`}>{title}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Закрыть" data-testid={`${testId}-close`}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
