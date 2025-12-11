import { pool } from '../config/database';

export interface Patient {
  id: number;
  name: string;
  email: string;
  phone: string;
  date_of_birth?: Date;
  address?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string;
  medical_history?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  created_at: Date;
}

export class PatientModel {
  // Find all patients
  static async findAll(): Promise<Patient[]> {
    const result = await pool.query('SELECT * FROM patients ORDER BY name');
    return result.rows;
  }

  // Find patient by ID
  static async findById(id: number): Promise<Patient | null> {
    const result = await pool.query('SELECT * FROM patients WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  // Find patient by email
  static async findByEmail(email: string): Promise<Patient | null> {
    const result = await pool.query('SELECT * FROM patients WHERE email = $1', [email]);
    return result.rows[0] || null;
  }

  // Create new patient
  static async create(patientData: Omit<Patient, 'id' | 'created_at'>): Promise<Patient> {
    const { name, email, phone } = patientData;
    
    const result = await pool.query(
      `INSERT INTO patients (name, email, phone, date_of_birth, address, gender)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, email, phone, patientData.date_of_birth, patientData.address, patientData.gender]
    );
    
    return result.rows[0];
  }

  // Update patient
  static async update(id: number, patientData: Partial<Patient>): Promise<Patient | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    for (const [key, value] of Object.entries(patientData)) {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }
    
    if (fields.length === 0) {
      return this.findById(id);
    }
    
    values.push(id);
    
    const result = await pool.query(
      `UPDATE patients SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    
    return result.rows[0] || null;
  }

  // Get patient appointments
  static async getAppointments(id: number): Promise<any[]> {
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
    
    return result.rows;
  }

  // Get patient statistics
  static async getStatistics(id: number): Promise<any> {
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_appointments,
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'CONFIRMED' THEN 1 END) as upcoming,
        COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled
       FROM appointments 
       WHERE patient_id = $1`,
      [id]
    );
    
    return result.rows[0];
  }
}