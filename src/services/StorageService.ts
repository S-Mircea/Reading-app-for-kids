import { AppState } from '../types'

const STORAGE_KEY = 'reading-adventure-app'
const STORAGE_VERSION = '2.0'

interface StoredPayload {
  version: string
  timestamp: string
  data: AppState
}

export class StorageService {
  private getStorageKey(key: string): string {
    return `${STORAGE_KEY}-${key}`
  }

  async saveAppState(state: AppState): Promise<void> {
    try {
      const dataToSave: StoredPayload = {
        version: STORAGE_VERSION,
        timestamp: new Date().toISOString(),
        data: state,
      }
      localStorage.setItem(this.getStorageKey('state'), JSON.stringify(dataToSave))
    } catch (error) {
      console.error('Error saving app state:', error)
      throw new Error('Failed to save app state')
    }
  }

  async loadAppState(): Promise<AppState | null> {
    try {
      const savedData = localStorage.getItem(this.getStorageKey('state'))
      if (!savedData) {
        return null
      }

      const parsed = JSON.parse(savedData) as StoredPayload
      if (!parsed || typeof parsed !== 'object' || !parsed.data) {
        return null
      }

      if (parsed.version !== STORAGE_VERSION) {
        const migrated = this.migrate(parsed)
        if (migrated) {
          // Re-persist under the current version so migration runs only once
          await this.saveAppState(migrated)
        }
        return migrated
      }

      return parsed.data
    } catch (error) {
      console.error('Error loading app state:', error)
      return null
    }
  }

  /**
   * Migrate older payloads to the current shape. v1 stored Date objects
   * (already ISO strings after JSON round-trip) and had no purchasedItems.
   */
  private migrate(payload: StoredPayload): AppState | null {
    if (payload.version === '1.0') {
      return {
        ...payload.data,
        purchasedItems: payload.data.purchasedItems ?? [],
      }
    }
    console.warn(`Unknown storage version "${payload.version}", discarding saved state`)
    return null
  }

  async clearAll(): Promise<void> {
    try {
      const keys = Object.keys(localStorage)
      keys.forEach((key) => {
        if (key.startsWith(STORAGE_KEY)) {
          localStorage.removeItem(key)
        }
      })
    } catch (error) {
      console.error('Error clearing storage:', error)
      throw new Error('Failed to clear storage')
    }
  }

  isAvailable(): boolean {
    try {
      const test = '__storage_test__'
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch {
      return false
    }
  }
}
