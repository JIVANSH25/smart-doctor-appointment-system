import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
} from '@mui/material';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';

interface Doctor {
  id: number;
  name: string;
  specialization: string;
  consultation_fee: number;
  email: string;
  phone: string;
}

interface DoctorListProps {
  doctors: Doctor[];
  onBookAppointment: (doctorId: number) => void;
}

const DoctorList: React.FC<DoctorListProps> = ({ doctors, onBookAppointment }) => {
  return (
    <Box sx={{ 
      display: 'grid', 
      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
      gap: 3 
    }}>
      {doctors.map((doctor) => (
        <Card key={doctor.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ flexGrow: 1 }}>
            <Box display="flex" alignItems="center" mb={2}>
              <MedicalServicesIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6" component="div">
                {doctor.name}
              </Typography>
            </Box>
            
            <Typography color="text.secondary" gutterBottom>
              {doctor.specialization}
            </Typography>
            
            <Typography variant="body2" sx={{ mt: 2 }}>
              <strong>Consultation Fee:</strong> ₹{doctor.consultation_fee}
            </Typography>
            
            <Typography variant="body2">
              <strong>Contact:</strong> {doctor.phone}
            </Typography>
            
            <Typography variant="body2">
              <strong>Email:</strong> {doctor.email}
            </Typography>
          </CardContent>
          
          <CardActions>
            <Button
              size="small"
              variant="contained"
              fullWidth
              onClick={() => onBookAppointment(doctor.id)}
            >
              Book Appointment
            </Button>
          </CardActions>
        </Card>
      ))}
    </Box>
  );
};

export default DoctorList;