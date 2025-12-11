import Queue from 'bull';
import { pool } from '../config/database';
import { RedisService } from '../services/redisService';
import dotenv from 'dotenv';

dotenv.config();

// Create a queue for background jobs
const expiryQueue = new Queue('appointment-expiry', process.env.REDIS_URL || 'redis://localhost:6379');

// Process expired bookings
expiryQueue.process(async (job) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Find PENDING appointments older than 2 minutes
    const expiredResult = await client.query(
      `SELECT a.id, a.slot_id, a.patient_id, s.doctor_id 
       FROM appointments a
       JOIN appointment_slots s ON a.slot_id = s.id
       WHERE a.status = 'PENDING' 
       AND a.created_at < NOW() - INTERVAL '2 minutes'
       FOR UPDATE SKIP LOCKED`
    );

    for (const appointment of expiredResult.rows) {
      // Update status to FAILED
      await client.query(
        `UPDATE appointments SET status = 'FAILED', updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1`,
        [appointment.id]
      );

      // Update slot back to AVAILABLE
      await client.query(
        `UPDATE appointment_slots SET status = 'AVAILABLE' WHERE id = $1`,
        [appointment.slot_id]
      );

      // Release Redis lock
      await RedisService.releaseLock(appointment.slot_id);
      await RedisService.removeFromQueue(appointment.doctor_id, appointment.patient_id);

      console.log(`Expired appointment ${appointment.id} released`);
    }

    await client.query('COMMIT');
    
    return { processed: expiredResult.rows.length };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error processing expired appointments:', error);
    throw error;
  } finally {
    client.release();
  }
});

// Add job to run every minute
expiryQueue.add({}, { repeat: { cron: '* * * * *' } });

// Handle queue events
expiryQueue.on('completed', (job, result) => {
  console.log(`Expiry job ${job.id} completed. Processed: ${result.processed}`);
});

expiryQueue.on('failed', (job, error) => {
  console.error(`Expiry job ${job.id} failed:`, error);
});

export default expiryQueue;