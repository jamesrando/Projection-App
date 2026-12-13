import { useId, useState, type ReactNode } from 'react'

interface TakeHomeDisclosureProps {
  label: string
  hint: string
  defaultOpen?: boolean
  children: ReactNode
}

export function TakeHomeDisclosure({
  label,
  hint,
  defaultOpen = false,
  children,
}: TakeHomeDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  return (
    <div className="take-home-disclosure">
      <button
        type="button"
        className="take-home-disclosure__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span
          className={`take-home-disclosure__chevron${open ? ' take-home-disclosure__chevron--open' : ''}`}
          aria-hidden="true"
        />
        <span className="take-home-disclosure__trigger-copy">
          <span className="take-home-disclosure__trigger-label">{label}</span>
          <span className="take-home-disclosure__trigger-hint">{hint}</span>
        </span>
      </button>
      {open ? (
        <div id={panelId} className="take-home-disclosure__panel">
          {children}
        </div>
      ) : null}
    </div>
  )
}
