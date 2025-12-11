import axios from 'axios';

// Auto-detect environment for API URL
const isProduction = process.env.NODE_ENV === 'production';
const API_BASE_URL = isProduction 
  ? '/api'  // Same domain on Vercel
  : 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Doctor APIs
export const getDoctors = async () => {
  try {
    const response = await api.get('/doctors');
    return response;
  } catch (error) {
    // Fallback to mock data in production
    if (process.env.NODE_ENV === 'production') {
      console.log('Using mock doctors data');
      return { 
        data: { 
          success: true, 
          data: [
            { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Cardiology', consultation_fee: 1500 },
            { id: 2, name: 'Dr. Michael Chen', specialization: 'Neurology', consultation_fee: 2000 },
            { id: 3, name: 'Dr. Priya Sharma', specialization: 'Pediatrics', consultation_fee: 1200 }
          ] 
        } 
      };
    }
    throw error;
  }
};

export const getDoctor = (id: number) => api.get(`/doctors/${id}`);

// Appointment APIs
export const getAvailableSlots = (doctorId: number, date?: string) => 
  api.get(`/appointments/slots/${doctorId}`, { params: { date } });

export const reserveAppointment = (doctorId: number, data: any) =>
  api.post(`/appointments/${doctorId}/reserve`, data);

export const confirmAppointment = (data: any) =>
  api.post('/appointments/confirm', data);

export const getQueuePosition = (appointmentId: number) =>
  api.get(`/appointments/queue/${appointmentId}`);

// Admin APIs
export const createSlot = (data: any) =>
  api.post('/appointments/slots', data);

export const getQueue = (doctorId: number) =>
  api.get(`/queue/doctor/${doctorId}`);