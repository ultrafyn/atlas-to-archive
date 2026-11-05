import Dexie from 'dexie'
import type { Table } from 'dexie'
import type { SavedLocation } from '@/api/lands.api'

export interface LocalLand extends SavedLocation {
  localId: string
  syncStatus: 'synced' | 'pending' | 'deleted'
  localCreatedAt: string
}

export class LandLocatorDB extends Dexie {
  lands!: Table<LocalLand>

  constructor() {
    super('LandLocatorDB')
    this.version(1).stores({
      lands: '++id, localId, syncStatus',
    })
  }
}

export const db = new LandLocatorDB()
