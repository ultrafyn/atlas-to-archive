import { db, type LocalLand } from './db'
import { landsAPI, type SavedLocation } from '@/api/lands.api'

export const syncService = {
  async addPending(
    data: Omit<SavedLocation, 'id' | 'created_at' | 'updated_at' | 'owner_email'>
  ): Promise<string> {
    const localId = crypto.randomUUID()
    const localLand: LocalLand = {
      ...data,
      id: 0,
      localId,
      syncStatus: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      owner_email: '',
      localCreatedAt: new Date().toISOString(),
    }
    await db.lands.add(localLand)
    return localId
  },

  async markSynced(localId: string, serverRecord: SavedLocation): Promise<void> {
    const existing = await db.lands.where('localId').equals(localId).first()
    if (existing) {
      await db.lands.update(existing.id, {
        ...serverRecord,
        syncStatus: 'synced',
      })
    }
  },

  async markDeleted(localId: string): Promise<void> {
    await db.lands
      .where('localId')
      .equals(localId)
      .modify({ syncStatus: 'deleted' })
  },

  async flushPending(): Promise<{ succeeded: number; failed: number }> {
    let succeeded = 0
    let failed = 0

    const pending = await db.lands
      .where('syncStatus')
      .equals('pending')
      .toArray()

    for (const land of pending) {
      try {
        const { localId, syncStatus, localCreatedAt, id, ...data } = land
        const response = await landsAPI.createLand(data)
        await syncService.markSynced(localId, response.data)
        succeeded++
      } catch (error) {
        console.error('❌ Failed to sync land:', land.title, error)
        failed++
      }
    }

    const deleted = await db.lands
      .where('syncStatus')
      .equals('deleted')
      .toArray()

    for (const land of deleted) {
      if (land.id > 0) {
        try {
          await landsAPI.deleteLand(land.id)
          await db.lands.delete(land.id)
          succeeded++
        } catch (error) {
          console.error('❌ Failed to delete land:', land.title, error)
          failed++
        }
      } else {
        await db.lands.delete(land.id)
        succeeded++
      }
    }

    return { succeeded, failed }
  },

  async refreshFromServer(lands: SavedLocation[]): Promise<void> {
    const landIds = lands.map((l) => l.id)

    await db.lands.where('syncStatus').equals('synced').modify((land) => {
      if (!landIds.includes(land.id)) {
        return
      }

      const updated = lands.find((l) => l.id === land.id)
      if (updated) {
        Object.assign(land, updated)
      }
    })

    for (const land of lands) {
      const existing = await db.lands.where('id').equals(land.id).first()
      if (!existing) {
        const localLand: LocalLand = {
          ...land,
          localId: crypto.randomUUID(),
          syncStatus: 'synced',
          localCreatedAt: new Date().toISOString(),
        }
        await db.lands.add(localLand)
      }
    }
  },

  async getAllLocal(): Promise<LocalLand[]> {
    return db.lands.where('syncStatus').notEqual('deleted').toArray()
  },

  async getPendingCount(): Promise<number> {
    return db.lands
      .where('syncStatus')
      .anyOf(['pending', 'deleted'])
      .count()
  },

  async clearAll(): Promise<void> {
    await db.lands.clear()
  },
}
