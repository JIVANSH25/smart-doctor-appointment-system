import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDoctors } from '../services/api';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  CircularProgress,
  Alert,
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

const HomePage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await getDoctors();
      setDoctors(response.data.data);
    } catch (err) {
      setError('Failed to load doctors. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = (doctorId: number) => {
    navigate(`/doctor/${doctorId}`);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <div>
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        Available Doctors
      </Typography>
      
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
                onClick={() => handleBookAppointment(doctor.id)}
              >
                Book Appointment
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>
    </div>
  );
};

export default HomePage;