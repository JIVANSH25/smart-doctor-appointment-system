import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctor, getAvailableSlots } from '../services/api';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

const DoctorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchDoctorAndSlots(parseInt(id));
    }
  }, [id]);

  const fetchDoctorAndSlots = async (doctorId: number) => {
    try {
      setLoading(true);
      const [doctorRes, slotsRes] = await Promise.all([
        getDoctor(doctorId),
        getAvailableSlots(doctorId)
      ]);
      setDoctor(doctorRes.data.data);
      setSlots(slotsRes.data.data);
    } catch (err) {
      setError('Failed to load doctor information');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleBookSlot = (slotId: number) => {
    navigate(`/booking/${id}?slotId=${slotId}`);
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

  if (!doctor) {
    return <Alert severity="warning">Doctor not found</Alert>;
  }

  return (
    <Container>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={handleBack}
        sx={{ mb: 3 }}
      >
        Back to Doctors
      </Button>

      <Typography variant="h4" gutterBottom>
        {doctor.name}
      </Typography>
      
      <Typography variant="h6" color="text.secondary" gutterBottom>
        {doctor.specialization}
      </Typography>

      {/* Simplified layout without Grid */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mt: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Doctor Information
              </Typography>
              <Typography><strong>Consultation Fee:</strong> ₹{doctor.consultation_fee}</Typography>
              <Typography><strong>Contact:</strong> {doctor.phone}</Typography>
              <Typography><strong>Email:</strong> {doctor.email}</Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <CalendarMonthIcon sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Available Slots ({slots.length})
                </Typography>
              </Box>
              
              {slots.length === 0 ? (
                <Typography color="text.secondary">
                  No available slots at the moment
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {slots.map((slot) => (
                    <Card key={slot.id} variant="outlined">
                      <CardContent>
                        <Typography>
                          {slot.date} - {slot.start_time} to {slot.end_time}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleBookSlot(slot.id)}
                        >
                          Book This Slot
                        </Button>
                      </CardActions>
                    </Card>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Container>
  );
};

export default DoctorPage;