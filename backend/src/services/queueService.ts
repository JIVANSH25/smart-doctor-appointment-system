import { pool } from '../config/database';
import { AppointmentModel } from '../models/Appointment';

export class QueueService {
  // Get doctor's current queue
  static async getDoctorQueue(doctorId: number): Promise<any[]> {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT 
          a.id,
          a.booking_reference,
          a.queue_position,
          a.status,
          a.symptoms,
          p.name as patient_name,
          p.phone as patient_phone,
          s.date,
          s.start_time,
          s.end_time,
          ROW_NUMBER() OVER (ORDER BY a.queue_position) as display_position
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.doctor_id = $1 
           AND a.status = 'CONFIRMED'
           AND s.date = CURRENT_DATE
         ORDER BY a.queue_position`,
        [doctorId]
      );
      
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Get next patient in queue
  static async getNextPatient(doctorId: number): Promise<any | null> {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT 
          a.id,
          a.booking_reference,
          a.queue_position,
          a.symptoms,
          p.name as patient_name,
          p.phone as patient_phone,
          s.date,
          s.start_time
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.doctor_id = $1 
           AND a.status = 'CONFIRMED'
           AND s.date = CURRENT_DATE
         ORDER BY a.queue_position
         LIMIT 1`,
        [doctorId]
      );
      
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Complete an appointment and update queue
  static async completeAppointment(appointmentId: number): Promise<{ success: boolean; message: string; data?: any }> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get appointment details
      const appointmentResult = await client.query(
        `SELECT doctor_id, queue_position FROM appointments WHERE id = $1 FOR UPDATE`,
        [appointmentId]
      );
      
      if (appointmentResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'Appointment not found'
        };
      }
      
      const { doctor_id, queue_position } = appointmentResult.rows[0];
      
      // Update appointment status to COMPLETED
      await client.query(
        `UPDATE appointments 
         SET status = 'COMPLETED', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [appointmentId]
      );
      
      // Update queue positions for remaining appointments
      await client.query(
        `UPDATE appointments 
         SET queue_position = queue_position - 1, updated_at = CURRENT_TIMESTAMP
         WHERE doctor_id = $1 
           AND status = 'CONFIRMED'
           AND queue_position > $2
           AND id IN (
             SELECT a.id FROM appointments a
             JOIN appointment_slots s ON a.slot_id = s.id
             WHERE s.date = CURRENT_DATE
           )`,
        [doctor_id, queue_position]
      );
      
      await client.query('COMMIT');
      
      return {
        success: true,
        message: 'Appointment completed successfully',
        data: { appointmentId, doctorId: doctor_id }
      };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error completing appointment:', error);
      return {
        success: false,
        message: 'Failed to complete appointment'
      };
    } finally {
      client.release();
    }
  }

  // Get queue statistics
  static async getQueueStats(doctorId: number): Promise<any> {
    const client = await pool.connect();
    
    try {
      // Get today's queue stats
      const queueStats = await client.query(
        `SELECT 
          COUNT(*) as total_in_queue,
          MIN(queue_position) as next_position,
          MAX(queue_position) as last_position,
          AVG(queue_position) as avg_position
         FROM appointments a
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.doctor_id = $1 
           AND a.status = 'CONFIRMED'
           AND s.date = CURRENT_DATE`,
        [doctorId]
      );
      
      // Get waiting time estimate (15 minutes per appointment)
      const stats = queueStats.rows[0];
      const estimatedWait = {
        nextPatient: stats.next_position ? 0 : null, // Next patient is ready now
        lastPatient: stats.last_position ? (stats.last_position * 15) : null,
        averageWait: stats.avg_position ? (Math.round(stats.avg_position * 15)) : null
      };
      
      // Get completed appointments today
      const completedStats = await client.query(
        `SELECT COUNT(*) as completed_today
         FROM appointments a
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.doctor_id = $1 
           AND a.status = 'COMPLETED'
           AND s.date = CURRENT_DATE`,
        [doctorId]
      );
      
      return {
        queue: {
          total: parseInt(stats.total_in_queue) || 0,
          nextPosition: parseInt(stats.next_position) || null,
          lastPosition: parseInt(stats.last_position) || null
        },
        waitTimes: estimatedWait,
        completedToday: parseInt(completedStats.rows[0].completed_today) || 0
      };
    } finally {
      client.release();
    }
  }

  // Get patient's current queue position
  static async getPatientQueuePosition(appointmentId: number): Promise<number> {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT queue_position 
         FROM appointments 
         WHERE id = $1 AND status = 'CONFIRMED'`,
        [appointmentId]
      );
      
      if (result.rows.length === 0) {
        return -1;
      }
      
      return result.rows[0].queue_position;
    } finally {
      client.release();
    }
  }

  // Recalculate queue positions for a doctor
  static async recalculateQueue(doctorId: number): Promise<void> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get all confirmed appointments for today ordered by slot time
      const appointments = await client.query(
        `SELECT a.id, s.date, s.start_time
         FROM appointments a
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.doctor_id = $1 
           AND a.status = 'CONFIRMED'
           AND s.date = CURRENT_DATE
         ORDER BY s.date, s.start_time`,
        [doctorId]
      );
      
      // Update queue positions
      for (let i = 0; i < appointments.rows.length; i++) {
        await client.query(
          `UPDATE appointments SET queue_position = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [i + 1, appointments.rows[i].id]
        );
      }
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}