import { Router } from 'express';
import { AppointmentController } from '../controllers/appointmentController';

const router = Router();

// Reserve appointment
router.post('/:doctorId/reserve', AppointmentController.reserve);

// Confirm appointment
router.post('/confirm', AppointmentController.confirm);

// Get available slots for a doctor
router.get('/slots/:doctorId', AppointmentController.getAvailableSlots);

// Create appointment slot (admin)
router.post('/slots', AppointmentController.createSlot);

// Get queue position for an appointment
router.get('/queue/:appointmentId', AppointmentController.getQueuePosition);

export default router;