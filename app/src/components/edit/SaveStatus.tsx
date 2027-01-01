import { useStore } from '../../store/use-store'

const TEXT = {
  saved: 'Saved',
  saving: 'Saving...',
  failed: 'Not saved!',
  readonly: 'Not saving',
} as const

/** What to do about it. Not a backup: it is made from what is saved, so it would not hold the change. */
const ADVICE: Partial<Record<keyof typeof TEXT, string>> = {
  failed: 'The last change could not be saved. Write it down, then reload and check it.',
  readonly: 'The saved data could not be read, so nothing is being saved. Reload.',
}

/** Beside Done while editing: whether the changes are safely written. */
export function SaveStatus() {
  const status = useStore(s => s.saveStatus)
  return (
    <span
      className={`tb-save is-${status}`}
      role="status"
      title={ADVICE[status]}
    >
      {status === 'saved' && <span aria-hidden="true">&#10003; </span>}
      {TEXT[status]}
    </span>
  )
}
