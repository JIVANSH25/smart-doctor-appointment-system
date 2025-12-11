import { Router } from 'express';
import { pool } from '../config/database';

const router = Router();

// Get all patients
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, date_of_birth FROM patients ORDER BY name'
    );
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get patient by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM patients WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create new patient
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, date_of_birth, address, gender } = req.body;
    
    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and phone are required'
      });
    }
    
    const result = await pool.query(
      `INSERT INTO patients (name, email, phone, date_of_birth, address, gender)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, email, phone, date_of_birth, address, gender]
    );
    
    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error: any) {
    console.error('Error creating patient:', error);
    
    if (error.code === '23505') { // Unique violation
      return res.status(409).json({
        success: false,
        message: 'Patient with this email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get patient appointments
router.get('/:id/appointments', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT 
        a.*,
        d.name as doctor_name,
        d.specialization,
        s.date,
        s.start_time,
        s.end_time
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       JOIN appointment_slots s ON a.slot_id = s.id
       WHERE a.patient_id = $1
       ORDER BY s.date DESC, s.start_time DESC`,
      [id]
    );
    
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;