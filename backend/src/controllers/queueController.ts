import { Request, Response } from 'express';
import { pool } from '../config/database';

export class QueueController {
  static async getDoctorQueue(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;
      
      const result = await pool.query(
        `SELECT 
          a.id,
          a.booking_reference,
          a.queue_position,
          a.status,
          a.symptoms,
          p.name as patient_name,
          s.date,
          s.start_time,
          s.end_time
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN appointment_slots s ON a.slot_id = s.id
         WHERE a.doctor_id = $1 AND a.status = 'CONFIRMED'
         ORDER BY s.date, s.start_time`,
        [doctorId]
      );
      
      res.status(200).json({ success: true, data: result.rows });
    } catch (error) {
      console.error('Error fetching doctor queue:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async getNextPatient(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;
      
      const result = await pool.query(
        `SELECT 
          a.id,
          p.name as patient_name,
          a.symptoms,
          a.queue_position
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
      
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'No patients in queue' });
      }
      
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Error fetching next patient:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async getQueueStats(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;
      
      const result = await pool.query(
        `SELECT 
          COUNT(*) as total_in_queue,
          MIN(queue_position) as next_position,
          MAX(queue_position) as last_position
         FROM appointments a
         WHERE a.doctor_id = $1 
           AND a.status = 'CONFIRMED'`,
        [doctorId]
      );
      
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Error fetching queue stats:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async getPatientQueuePosition(req: Request, res: Response) {
    try {
      const { appointmentId } = req.params;
      
      const result = await pool.query(
        `SELECT 
          a.queue_position,
          COUNT(*) OVER () as total_in_queue,
          d.name as doctor_name
         FROM appointments a
         JOIN doctors d ON a.doctor_id = d.id
         WHERE a.id = $1 AND a.status = 'CONFIRMED'`,
        [appointmentId]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Appointment not found in queue' });
      }
      
      const appointment = result.rows[0];
      const estimatedWaitMinutes = appointment.queue_position * 15;
      
      res.status(200).json({
        success: true,
        data: {
          position: appointment.queue_position,
          totalInQueue: appointment.total_in_queue,
          doctorName: appointment.doctor_name,
          estimatedWaitMinutes,
          estimatedWaitTime: new Date(Date.now() + estimatedWaitMinutes * 60000).toLocaleTimeString()
        }
      });
    } catch (error) {
      console.error('Error getting queue position:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async completeAppointment(req: Request, res: Response) {
    try {
      const { appointmentId } = req.params;
      
      const result = await pool.query(
        `UPDATE appointments 
         SET status = 'COMPLETED', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 RETURNING *`,
        [appointmentId]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }
      
      res.status(200).json({
        success: true,
        message: 'Appointment completed successfully',
        data: result.rows[0]
      });
    } catch (error) {
      console.error('Error completing appointment:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
}