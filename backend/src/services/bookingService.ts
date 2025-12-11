import { pool } from '../config/database';
import { generateBookingReference } from '../utils/helpers';

export class BookingService {
  // Reserve appointment using PostgreSQL transactions and row locking
  static async reserveAppointment(
    slotId: number,
    patientId: number,
    doctorId: number,
    symptoms?: string
  ): Promise<{ success: boolean; bookingRef?: string; message: string }> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Use SELECT FOR UPDATE to lock the slot row
      const slotCheck = await client.query(
        `SELECT status FROM appointment_slots 
         WHERE id = $1 
         FOR UPDATE NOWAIT`,
        [slotId]
      );

      if (slotCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'Slot not found'
        };
      }

      if (slotCheck.rows[0].status !== 'AVAILABLE') {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'Slot is no longer available'
        };
      }

      // Create booking reference
      const bookingRef = generateBookingReference();
      
      // Insert appointment with PENDING status
      await client.query(
        `INSERT INTO appointments 
         (patient_id, slot_id, booking_reference, status, symptoms) 
         VALUES ($1, $2, $3, 'PENDING', $4)`,
        [patientId, slotId, bookingRef, symptoms]
      );

      // Update slot status to LOCKED
      await client.query(
        `UPDATE appointment_slots SET status = 'LOCKED' WHERE id = $1`,
        [slotId]
      );

      await client.query('COMMIT');

      return {
        success: true,
        bookingRef,
        message: 'Appointment reserved successfully. Please confirm within 2 minutes.'
      };

    } catch (error: any) {
      await client.query('ROLLBACK');
      
      // Check for "could not obtain lock" error (concurrency conflict)
      if (error.code === '55P03') {
        return {
          success: false,
          message: 'Slot is currently being booked by another user. Please try again.'
        };
      }
      
      console.error('Error reserving appointment:', error);
      return {
        success: false,
        message: 'An error occurred while reserving your appointment.'
      };
    } finally {
      client.release();
    }
  }

  // Confirm appointment
  static async confirmAppointment(
    bookingRef: string,
    patientId: number
  ): Promise<{ success: boolean; message: string }> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get and lock the appointment
      const appointmentResult = await client.query(
        `SELECT a.id, a.slot_id, a.status, s.doctor_id 
         FROM appointments a
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.booking_reference = $1 AND a.patient_id = $2
         FOR UPDATE`,
        [bookingRef, patientId]
      );

      if (appointmentResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'Appointment not found'
        };
      }

      const appointment = appointmentResult.rows[0];

      if (appointment.status !== 'PENDING') {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: `Appointment is already ${appointment.status.toLowerCase()}`
        };
      }

      // Check if slot is still LOCKED (not expired)
      const slotCheck = await client.query(
        `SELECT status FROM appointment_slots WHERE id = $1`,
        [appointment.slot_id]
      );

      if (slotCheck.rows[0].status !== 'LOCKED') {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'Reservation has expired. Please book again.'
        };
      }

      // Calculate queue position
      const queuePosition = await this.calculateQueuePosition(
        appointment.doctor_id,
        appointment.slot_id
      );

      // Update to CONFIRMED
      await client.query(
        `UPDATE appointments 
         SET status = 'CONFIRMED', queue_position = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $2`,
        [queuePosition, appointment.id]
      );

      // Update slot to BOOKED
      await client.query(
        `UPDATE appointment_slots SET status = 'BOOKED' WHERE id = $1`,
        [appointment.slot_id]
      );

      await client.query('COMMIT');

      return {
        success: true,
        message: `Appointment confirmed! Your queue position is ${queuePosition}.`
      };

    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error confirming appointment:', error);
      return {
        success: false,
        message: 'An error occurred while confirming your appointment.'
      };
    } finally {
      client.release();
    }
  }

  // Calculate queue position
  private static async calculateQueuePosition(
    doctorId: number,
    slotId: number
  ): Promise<number> {
    const client = await pool.connect();
    
    try {
      // Get slot time
      const slotResult = await client.query(
        `SELECT date, start_time FROM appointment_slots WHERE id = $1`,
        [slotId]
      );

      if (slotResult.rows.length === 0) return 1;

      const { date, start_time } = slotResult.rows[0];

      // Count confirmed appointments before this slot
      const countResult = await client.query(
        `SELECT COUNT(*) as position
         FROM appointments a
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE s.doctor_id = $1 
         AND a.status = 'CONFIRMED'
         AND (
           s.date < $2 
           OR (s.date = $2 AND s.start_time <= $3)
         )`,
        [doctorId, date, start_time]
      );

      return parseInt(countResult.rows[0].position) + 1;
    } finally {
      client.release();
    }
  }

  // Get available slots
  static async getAvailableSlots(
    doctorId: number,
    date?: string
  ): Promise<any[]> {
    const client = await pool.connect();
    
    try {
      let query = `
        SELECT s.*, d.name as doctor_name, d.specialization
        FROM appointment_slots s
        JOIN doctors d ON s.doctor_id = d.id
        WHERE s.doctor_id = $1 AND s.status = 'AVAILABLE'
      `;
      
      const params: any[] = [doctorId];
      
      if (date) {
        query += ` AND s.date = $2`;
        params.push(date);
      }
      
      query += ` ORDER BY s.date, s.start_time`;
      
      const result = await client.query(query, params);
      return result.rows;
    } finally {
      client.release();
    }
  }
}