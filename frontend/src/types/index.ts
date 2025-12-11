export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  consultation_fee: number;
  email: string;
  phone: string;
}

export interface AppointmentSlot {
  id: number;
  doctor_id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: 'AVAILABLE' | 'LOCKED' | 'BOOKED';
  doctor_name: string;
  specialization: string;
}

export interface Appointment {
  id: number;
  patient_id: number;
  slot_id: number;
  booking_reference: string;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED' | 'COMPLETED' | 'CANCELLED';
  queue_position: number;
  symptoms: string;
}

export interface Patient {
  id: number;
  name: string;
  email: string;
  phone: string;
  date_of_birth: string;
}