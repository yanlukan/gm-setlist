/** Short enough for the line at the bottom of the screen. The change may be on screen only, and a reload then shows what is really saved. */
export const NOT_SAVED = 'Not saved. Reload, then check your last change.'

/** For a write's catch: a change that could not be saved must be said on screen, never only in the console. */
export const notSaved = (label: string, showToast: (message: string) => void) => (e: unknown) => {
  console.warn(`${label} failed:`, e)
  showToast(NOT_SAVED)
}
