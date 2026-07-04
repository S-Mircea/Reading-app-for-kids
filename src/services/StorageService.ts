import { AppState } from '../types'

const STORAGE_KEY = 'reading-adventure-app'
const STORAGE_VERSION = '1.0'

export class StorageService {
  private getStorageKey(key: string): string {
    return `${STORAGE_KEY}-${key}`
  }

  async saveAppState(state: AppState): Promise<void> {
    try {
      const dataToSave = {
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

      const parsed = JSON.parse(savedData)

      // Version migration logic
      if (parsed.version !== STORAGE_VERSION) {
        console.warn('Storage version mismatch, migrating data...')
        // Add migration logic here if needed in future versions
      }

      return parsed.data as AppState
    } catch (error) {
      console.error('Error loading app state:', error)
      return null
    }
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

  async saveItem<T>(key: string, data: T): Promise<void> {
    try {
      localStorage.setItem(this.getStorageKey(key), JSON.stringify(data))
    } catch (error) {
      console.error(`Error saving ${key}:`, error)
      throw new Error(`Failed to save ${key}`)
    }
  }

  async loadItem<T>(key: string): Promise<T | null> {
    try {
      const data = localStorage.getItem(this.getStorageKey(key))
      return data ? (JSON.parse(data) as T) : null
    } catch (error) {
      console.error(`Error loading ${key}:`, error)
      return null
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      localStorage.removeItem(this.getStorageKey(key))
    } catch (error) {
      console.error(`Error removing ${key}:`, error)
      throw new Error(`Failed to remove ${key}`)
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
