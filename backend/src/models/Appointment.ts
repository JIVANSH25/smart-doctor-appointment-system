import { pool } from '../config/database';

export interface Appointment {
  id: number;
  patient_id: number;
  slot_id: number;
  doctor_id: number;
  booking_reference: string;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  queue_position: number;
  symptoms: string;
  diagnosis?: string;
  prescription?: string;
  notes?: string;
  is_follow_up: boolean;
  previous_appointment_id?: number;
  created_at: Date;
  updated_at: Date;
  confirmed_at?: Date;
  completed_at?: Date;
}

export class AppointmentModel {
  // Find appointment by ID
  static async findById(id: number): Promise<Appointment | null> {
    const result = await pool.query('SELECT * FROM appointments WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  // Find appointment by booking reference
  static async findByReference(bookingRef: string): Promise<Appointment | null> {
    const result = await pool.query('SELECT * FROM appointments WHERE booking_reference = $1', [bookingRef]);
    return result.rows[0] || null;
  }

  // Create new appointment
  static async create(appointmentData: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>): Promise<Appointment> {
    const { patient_id, slot_id, doctor_id, booking_reference, status, symptoms } = appointmentData;
    
    const result = await pool.query(
      `INSERT INTO appointments 
       (patient_id, slot_id, doctor_id, booking_reference, status, symptoms, queue_position)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [patient_id, slot_id, doctor_id, booking_reference, status, symptoms, appointmentData.queue_position || 0]
    );
    
    return result.rows[0];
  }

  // Update appointment status
  static async updateStatus(id: number, status: Appointment['status']): Promise<Appointment | null> {
    const result = await pool.query(
      `UPDATE appointments SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 RETURNING *`,
      [status, id]
    );
    
    return result.rows[0] || null;
  }

  // Confirm appointment
  static async confirm(id: number, queuePosition: number): Promise<Appointment | null> {
    const result = await pool.query(
      `UPDATE appointments 
       SET status = 'CONFIRMED', queue_position = $1, confirmed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 RETURNING *`,
      [queuePosition, id]
    );
    
    return result.rows[0] || null;
  }

  // Complete appointment
  static async complete(id: number, diagnosis?: string, prescription?: string): Promise<Appointment | null> {
    const result = await pool.query(
      `UPDATE appointments 
       SET status = 'COMPLETED', diagnosis = $1, prescription = $2, 
           completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 RETURNING *`,
      [diagnosis, prescription, id]
    );
    
    return result.rows[0] || null;
  }

  // Get appointments by doctor
  static async findByDoctor(doctorId: number, date?: string): Promise<Appointment[]> {
    let query = `
      SELECT a.*, p.name as patient_name, p.phone as patient_phone
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN appointment_slots s ON a.slot_id = s.id
      WHERE a.doctor_id = $1
    `;
    
    const params: any[] = [doctorId];
    
    if (date) {
      query += ` AND s.date = $2`;
      params.push(date);
    }
    
    query += ` ORDER BY s.date, s.start_time`;
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  // Get appointments by patient
  static async findByPatient(patientId: number): Promise<Appointment[]> {
    const result = await pool.query(
      `SELECT a.*, d.name as doctor_name, d.specialization, s.date, s.start_time, s.end_time
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       JOIN appointment_slots s ON a.slot_id = s.id
       WHERE a.patient_id = $1
       ORDER BY s.date DESC, s.start_time DESC`,
      [patientId]
    );
    
    return result.rows;
  }

  // Calculate queue position for a doctor on a specific date
  static async calculateQueuePosition(doctorId: number, slotId: number): Promise<number> {
    const slotResult = await pool.query(
      `SELECT date, start_time FROM appointment_slots WHERE id = $1`,
      [slotId]
    );
    
    if (slotResult.rows.length === 0) return 1;
    
    const { date, start_time } = slotResult.rows[0];
    
    const countResult = await pool.query(
      `SELECT COUNT(*) as position
       FROM appointments a
       JOIN appointment_slots s ON a.slot_id = s.id
       WHERE a.doctor_id = $1 
       AND a.status = 'CONFIRMED'
       AND (
         s.date < $2 
         OR (s.date = $2 AND s.start_time < $3)
       )`,
      [doctorId, date, start_time]
    );
    
    return parseInt(countResult.rows[0].position) + 1;
  }
}