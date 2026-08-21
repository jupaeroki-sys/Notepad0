/**
 * Storage Service Abstraction for NoteFlow
 * 
 * Provides a uniform asynchronous storage interface (IStorageDriver).
 * Default driver uses @capacitor/preferences with browser localStorage fallback.
 * Can be effortlessly swapped with an SQLite driver (e.g. @capacitor-community/sqlite)
 * without touching any UI or NotesService code.
 */

import { Preferences } from '@capacitor/preferences';

export interface IStorageDriver {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
}

class CapacitorPreferencesDriver implements IStorageDriver {
  private isCapacitorAvailable(): boolean {
    return typeof window !== 'undefined' && 'Capacitor' in window;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const { value } = await Preferences.get({ key });
      if (value === null || value === undefined) {
        // Fallback check in standard localStorage
        const localVal = localStorage.getItem(key);
        return localVal ? JSON.parse(localVal) : null;
      }
      return JSON.parse(value);
    } catch (e) {
      console.warn(`Preferences.get failed for key "${key}", falling back to localStorage:`, e);
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch {
        return null;
      }
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    const stringified = JSON.stringify(value);
    try {
      await Preferences.set({ key, value: stringified });
    } catch (e) {
      console.warn(`Preferences.set failed for key "${key}":`, e);
    }
    // Also mirror to localStorage for instantaneous browser fallback
    try {
      localStorage.setItem(key, stringified);
    } catch (e) {
      console.error(`localStorage.setItem failed for key "${key}":`, e);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch (e) {
      console.warn(`Preferences.remove failed for key "${key}":`, e);
    }
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`localStorage.removeItem failed for key "${key}":`, e);
    }
  }

  async clear(): Promise<void> {
    try {
      await Preferences.clear();
    } catch (e) {
      console.warn('Preferences.clear failed:', e);
    }
    try {
      localStorage.clear();
    } catch (e) {
      console.error('localStorage.clear failed:', e);
    }
  }

  async keys(): Promise<string[]> {
    try {
      const { keys } = await Preferences.keys();
      return keys;
    } catch (e) {
      console.warn('Preferences.keys failed, using localStorage keys:', e);
      return Object.keys(localStorage);
    }
  }
}

// Singleton storage service exposing the clean IStorageDriver contract
export class StorageService {
  private static instance: StorageService;
  private driver: IStorageDriver;

  private constructor(driver?: IStorageDriver) {
    this.driver = driver || new CapacitorPreferencesDriver();
  }

  public static getInstance(customDriver?: IStorageDriver): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService(customDriver);
    }
    return StorageService.instance;
  }

  public setDriver(driver: IStorageDriver): void {
    this.driver = driver;
  }

  public async get<T>(key: string): Promise<T | null> {
    return this.driver.get<T>(key);
  }

  public async set<T>(key: string, value: T): Promise<void> {
    return this.driver.set<T>(key, value);
  }

  public async remove(key: string): Promise<void> {
    return this.driver.remove(key);
  }

  public async clear(): Promise<void> {
    return this.driver.clear();
  }

  public async keys(): Promise<string[]> {
    return this.driver.keys();
  }
}

export const storageService = StorageService.getInstance();
