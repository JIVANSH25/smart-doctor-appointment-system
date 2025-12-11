import { Request, Response } from 'express';
import { BookingService } from '../services/bookingService';
import { pool } from '../config/database';

export class AppointmentController {
  // Reserve appointment
  static async reserve(req: Request, res: Response) {
    try {
      const { slotId, patientId, symptoms } = req.body;
      const doctorId = parseInt(req.params.doctorId);

      if (!slotId || !patientId || !doctorId) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: slotId, patientId, doctorId'
        });
      }

      const result = await BookingService.reserveAppointment(
        slotId,
        patientId,
        doctorId,
        symptoms
      );

      if (result.success) {
        return res.status(200).json({
          success: true,
          bookingRef: result.bookingRef,
          message: result.message
        });
      } else {
        return res.status(409).json({
          success: false,
          message: result.message
        });
      }
    } catch (error) {
      console.error('Error in reserve endpoint:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Confirm appointment
  static async confirm(req: Request, res: Response) {
    try {
      const { bookingRef, patientId } = req.body;

      if (!bookingRef || !patientId) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: bookingRef, patientId'
        });
      }

      const result = await BookingService.confirmAppointment(bookingRef, patientId);

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: result.message
        });
      } else {
        return res.status(400).json({
          success: false,
          message: result.message
        });
      }
    } catch (error) {
      console.error('Error in confirm endpoint:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get available slots
  static async getAvailableSlots(req: Request, res: Response) {
    try {
      const doctorId = parseInt(req.params.doctorId);
      const { date } = req.query;

      if (!doctorId) {
        return res.status(400).json({
          success: false,
          message: 'Doctor ID is required'
        });
      }

      const slots = await BookingService.getAvailableSlots(
        doctorId,
        date as string
      );

      return res.status(200).json({
        success: true,
        data: slots
      });
    } catch (error) {
      console.error('Error getting available slots:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Create appointment slot (admin function)
  static async createSlot(req: Request, res: Response) {
    const client = await pool.connect();
    
    try {
      const { doctorId, date, startTime, endTime } = req.body;

      if (!doctorId || !date || !startTime || !endTime) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields'
        });
      }

      await client.query('BEGIN');

      // Check for overlapping slots
      const overlapCheck = await client.query(
        `SELECT id FROM appointment_slots 
         WHERE doctor_id = $1 AND date = $2 
         AND (
           (start_time < $4 AND end_time > $3) OR
           (start_time >= $3 AND start_time < $4)
         )`,
        [doctorId, date, startTime, endTime]
      );

      if (overlapCheck.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          success: false,
          message: 'Time slot overlaps with existing appointment'
        });
      }

      // Create the slot
      const result = await client.query(
        `INSERT INTO appointment_slots 
         (doctor_id, date, start_time, end_time, status) 
         VALUES ($1, $2, $3, $4, 'AVAILABLE') 
         RETURNING *`,
        [doctorId, date, startTime, endTime]
      );

      await client.query('COMMIT');

      return res.status(201).json({
        success: true,
        data: result.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating slot:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    } finally {
      client.release();
    }
  }

  // Get queue position
  static async getQueuePosition(req: Request, res: Response) {
    try {
      const { appointmentId } = req.params;
      const client = await pool.connect();

      const result = await client.query(
        `SELECT a.queue_position, a.status, 
                s.date, s.start_time,
                d.name as doctor_name,
                COUNT(*) OVER () as total_in_queue
         FROM appointments a
         JOIN appointment_slots s ON a.slot_id = s.id
         JOIN doctors d ON s.doctor_id = d.id
         WHERE a.id = $1`,
        [appointmentId]
      );

      client.release();

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found'
        });
      }

      const appointment = result.rows[0];
      
      // Calculate estimated wait time (assuming 15 minutes per appointment)
      const estimatedWaitMinutes = appointment.queue_position * 15;
      
      return res.status(200).json({
        success: true,
        data: {
          position: appointment.queue_position,
          totalInQueue: appointment.total_in_queue,
          status: appointment.status,
          appointmentTime: `${appointment.date} ${appointment.start_time}`,
          doctorName: appointment.doctor_name,
          estimatedWaitMinutes: estimatedWaitMinutes,
          estimatedWaitTime: new Date(Date.now() + estimatedWaitMinutes * 60000).toLocaleTimeString()
        }
      });
    } catch (error) {
      console.error('Error getting queue position:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}