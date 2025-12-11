import { Request, Response } from 'express';
import { pool } from '../config/database';

export class DoctorController {
  static async getAllDoctors(req: Request, res: Response) {
    try {
      const result = await pool.query('SELECT * FROM doctors ORDER BY name');
      res.status(200).json({ success: true, data: result.rows });
    } catch (error) {
      console.error('Error fetching doctors:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async getDoctorById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await pool.query('SELECT * FROM doctors WHERE id = $1', [id]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }
      
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Error fetching doctor:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async createDoctor(req: Request, res: Response) {
    try {
      const { name, specialization, consultation_fee, email, phone } = req.body;
      
      if (!name || !specialization || !consultation_fee || !email) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }
      
      const result = await pool.query(
        `INSERT INTO doctors (name, specialization, consultation_fee, email, phone)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [name, specialization, consultation_fee, email, phone]
      );
      
      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (error: any) {
      console.error('Error creating doctor:', error);
      
      if (error.code === '23505') {
        return res.status(409).json({ success: false, message: 'Doctor with this email already exists' });
      }
      
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  static async getDoctorSchedule(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { date } = req.query;
      
      let query = `
        SELECT s.*, 
               EXISTS(SELECT 1 FROM appointments a WHERE a.slot_id = s.id AND a.status = 'CONFIRMED') as is_booked
        FROM appointment_slots s
        WHERE s.doctor_id = $1
      `;
      
      const params: any[] = [id];
      
      if (date) {
        query += ` AND s.date = $2`;
        params.push(date);
      }
      
      query += ` ORDER BY s.date, s.start_time`;
      
      const result = await pool.query(query, params);
      res.status(200).json({ success: true, data: result.rows });
    } catch (error) {
      console.error('Error fetching doctor schedule:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
}