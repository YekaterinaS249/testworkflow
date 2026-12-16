export function Alert({ kind, children, testId }: { kind: 'error' | 'success'; children: string; testId: string }) {
  return (
    <div className={`alert alert--${kind}`} role={kind === 'error' ? 'alert' : 'status'} data-testid={testId}>
      {children}
    </div>
  )
}
