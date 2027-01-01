import { useEffect, useRef } from 'react'
import { useStore, whenSaved } from '../store/use-store'
import { exportAllData, importAllData, NO_RESTORE_POINT, readBackupFile, takeSnapshot } from '../store/persistence'
import { shareFile } from '../utils/share'

/** The saved data once the last change is in it. */
const readBackup = () => whenSaved().then(exportAllData)

/**
 * Saving and loading a backup file. iOS only opens the share sheet straight
 * from a tap, so the backup is prepared when the hook mounts (the More sheet
 * opening) and is ready the moment Export is tapped. A change made with the
 * sheet open makes it again: the file holds the data as it is at the tap.
 */
export function useBackup() {
  const hydrate = useStore(s => s.hydrate)
  const showToast = useStore(s => s.showToast)
  const prepared = useRef<string | null>(null)

  // Everything the file holds
  const edits = useStore(s => s.edits)
  const setlistData = useStore(s => s.setlistData)
  const customSongs = useStore(s => s.customSongs)
  const ownShapes = useStore(s => s.ownShapes)
  const selectedVoicings = useStore(s => s.selectedVoicings)
  const theme = useStore(s => s.theme)

  useEffect(() => {
    let current = true
    prepared.current = null
    readBackup().then(json => { if (current) prepared.current = json }).catch(() => {})
    return () => { current = false }
  }, [edits, setlistData, customSongs, ownShapes, selectedVoicings, theme])

  const exportBackup = async () => {
    try {
      const json = prepared.current ?? (await readBackup())
      const name = `playbook-backup-${new Date().toISOString().slice(0, 10)}.json`
      const outcome = await shareFile(new File([json], name, { type: 'application/json' }))
      if (outcome === 'downloaded') showToast('Backup downloaded')
    } catch {
      showToast('Could not create the backup')
    }
  }

  const importBackup = async (file: File) => {
    try {
      const json = await file.text()
      readBackupFile(json) // a wrong file is refused here, before it takes a restore point's place
      // Importing replaces everything, so keep a way back first.
      if (!(await takeSnapshot('before import'))) throw new Error(NO_RESTORE_POINT)
      await importAllData(json)
      await hydrate()
      alert('Data imported successfully. Page will reload.')
      location.reload()
    } catch (err) {
      alert('Import failed: ' + (err instanceof Error ? err.message : 'Unknown error'))
    }
  }

  return { exportBackup, importBackup }
}
