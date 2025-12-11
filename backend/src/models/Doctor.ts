import { pool } from '../config/database';

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  consultation_fee: number;
  email: string;
  phone: string;
  experience_years?: number;
  qualification?: string;
  bio?: string;
  availability_days?: string;
  consultation_hours?: string;
  profile_image_url?: string;
  created_at: Date;
}

export class DoctorModel {
  // Find all doctors
  static async findAll(): Promise<Doctor[]> {
    const result = await pool.query('SELECT * FROM doctors ORDER BY name');
    return result.rows;
  }

  // Find doctor by ID
  static async findById(id: number): Promise<Doctor | null> {
    const result = await pool.query('SELECT * FROM doctors WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  // Find doctors by specialization
  static async findBySpecialization(specialization: string): Promise<Doctor[]> {
    const result = await pool.query(
      'SELECT * FROM doctors WHERE specialization = $1 ORDER BY name',
      [specialization]
    );
    return result.rows;
  }

  // Create new doctor
  static async create(doctorData: Omit<Doctor, 'id' | 'created_at'>): Promise<Doctor> {
    const { name, specialization, consultation_fee, email, phone } = doctorData;
    
    const result = await pool.query(
      `INSERT INTO doctors (name, specialization, consultation_fee, email, phone)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, specialization, consultation_fee, email, phone]
    );
    
    return result.rows[0];
  }

  // Update doctor
  static async update(id: number, doctorData: Partial<Doctor>): Promise<Doctor | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    for (const [key, value] of Object.entries(doctorData)) {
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
      `UPDATE doctors SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} RETURNING *`,
      values
    );
    
    return result.rows[0] || null;
  }

  // Delete doctor
  static async delete(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM doctors WHERE id = $1', [id]);
    return result.rowCount > 0;
  }

  // Get doctor statistics
  static async getStatistics(id: number): Promise<any> {
    const [appointmentsResult, slotsResult] = await Promise.all([
      pool.query(
        `SELECT 
          COUNT(*) as total_appointments,
          COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
          COUNT(CASE WHEN status = 'CONFIRMED' THEN 1 END) as upcoming,
          COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled
         FROM appointments 
         WHERE doctor_id = $1`,
        [id]
      ),
      pool.query(
        `SELECT 
          COUNT(*) as total_slots,
          COUNT(CASE WHEN status = 'AVAILABLE' THEN 1 END) as available,
          COUNT(CASE WHEN status = 'BOOKED' THEN 1 END) as booked
         FROM appointment_slots 
         WHERE doctor_id = $1 AND date >= CURRENT_DATE`,
        [id]
      )
    ]);
    
    return {
      appointments: appointmentsResult.rows[0],
      slots: slotsResult.rows[0]
    };
  }
}