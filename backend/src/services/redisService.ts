import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

export class RedisService {
  private static readonly LOCK_EXPIRY = 120; // 2 minutes in seconds
  private static readonly QUEUE_PREFIX = 'queue:doctor:';
  private static readonly LOCK_PREFIX = 'lock:slot:';

  // Lock a slot for booking (atomic operation)
  static async lockSlot(slotId: number, patientId: number): Promise<boolean> {
    const lockKey = `${this.LOCK_PREFIX}${slotId}`;
    
    // Use SET with NX (Only set if not exists) and EX (Expire in seconds)
    const result = await redis.set(
      lockKey,
      patientId.toString(),
      'EX',
      this.LOCK_EXPIRY,
      'NX'
    );
    
    return result === 'OK';
  }

  // Release a slot lock
  static async releaseLock(slotId: number): Promise<void> {
    const lockKey = `${this.LOCK_PREFIX}${slotId}`;
    await redis.del(lockKey);
  }

  // Check if slot is locked
  static async isSlotLocked(slotId: number): Promise<boolean> {
    const lockKey = `${this.LOCK_PREFIX}${slotId}`;
    const result = await redis.exists(lockKey);
    return result === 1;
  }

  // Get patient who locked the slot
  static async getLockOwner(slotId: number): Promise<number | null> {
    const lockKey = `${this.LOCK_PREFIX}${slotId}`;
    const owner = await redis.get(lockKey);
    return owner ? parseInt(owner) : null;
  }

  // Lua script for atomic lock check and set (more complex scenario)
  static async atomicReserveSlot(
    slotId: number, 
    patientId: number, 
    doctorId: number
  ): Promise<boolean> {
    const luaScript = `
      local lockKey = KEYS[1]
      local queueKey = KEYS[2]
      local slotId = ARGV[1]
      local patientId = ARGV[2]
      local expiry = ARGV[3]
      
      -- Check if slot is already locked
      local isLocked = redis.call('EXISTS', lockKey)
      if isLocked == 1 then
        return 0
      end
      
      -- Lock the slot
      redis.call('SET', lockKey, patientId, 'EX', expiry)
      
      -- Add to doctor's queue
      redis.call('ZADD', queueKey, 'NX', tonumber(slotId), patientId)
      
      return 1
    `;
    
    const lockKey = `${this.LOCK_PREFIX}${slotId}`;
    const queueKey = `${this.QUEUE_PREFIX}${doctorId}`;
    
    const result = await redis.eval(
      luaScript,
      2,
      lockKey,
      queueKey,
      slotId.toString(),
      patientId.toString(),
      this.LOCK_EXPIRY.toString()
    );
    
    return result === 1;
  }

  // Get queue position
  static async getQueuePosition(doctorId: number, patientId: number): Promise<number> {
    const queueKey = `${this.QUEUE_PREFIX}${doctorId}`;
    const position = await redis.zrank(queueKey, patientId.toString());
    return position !== null ? position + 1 : -1;
  }

  // Remove from queue
  static async removeFromQueue(doctorId: number, patientId: number): Promise<void> {
    const queueKey = `${this.QUEUE_PREFIX}${doctorId}`;
    await redis.zrem(queueKey, patientId.toString());
  }
}

export default redis;