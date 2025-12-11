import { Router } from 'express';
import { DoctorController } from '../controllers/doctorController';

const router = Router();

// Get all doctors
router.get('/', DoctorController.getAllDoctors);

// Get doctor by ID
router.get('/:id', DoctorController.getDoctorById);

// Create doctor (admin function)
router.post('/', DoctorController.createDoctor);

// Get doctor's schedule/slots
router.get('/:id/schedule', DoctorController.getDoctorSchedule);

export default router;