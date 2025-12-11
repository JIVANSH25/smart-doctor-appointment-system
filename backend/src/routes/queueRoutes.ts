import { Router } from 'express';
import { QueueController } from '../controllers/queueController';

const router = Router();

// Get queue for a doctor
router.get('/doctor/:doctorId', QueueController.getDoctorQueue);

// Get next patient in queue
router.get('/next/:doctorId', QueueController.getNextPatient);

// Get queue statistics
router.get('/stats/:doctorId', QueueController.getQueueStats);

// Get patient's queue position
router.get('/position/:appointmentId', QueueController.getPatientQueuePosition);

// Mark appointment as completed
router.put('/complete/:appointmentId', QueueController.completeAppointment);

export default router;