import React, { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { reserveAppointment } from '../services/api';
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Box,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const BookingPage: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const slotId = searchParams.get('slotId');
  
  const [formData, setFormData] = useState({
    patientId: '',
    patientName: '',
    phone: '',
    email: '',
    symptoms: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!slotId || !doctorId) {
      setError('Slot or doctor information missing');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const bookingData = {
        slotId: parseInt(slotId),
        patientId: parseInt(formData.patientId) || 1,
        symptoms: formData.symptoms,
      };

      const response = await reserveAppointment(parseInt(doctorId), bookingData);
      
      if (response.data.success) {
        setBookingResult(response.data);
      } else {
        setError(response.data.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(`/doctor/${doctorId}`);
  };

  if (!slotId) {
    return (
      <Container>
        <Alert severity="error">No slot selected</Alert>
        <Button onClick={handleBack} sx={{ mt: 2 }}>
          Back to Doctor
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={handleBack}
        sx={{ mb: 3 }}
      >
        Back to Doctor
      </Button>

      <Typography variant="h4" gutterBottom>
        Book Appointment
      </Typography>

      {bookingResult ? (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" color="success.main" gutterBottom>
              ✅ Appointment Reserved Successfully!
            </Typography>
            <Typography><strong>Booking Reference:</strong> {bookingResult.bookingRef}</Typography>
            <Typography><strong>Status:</strong> {bookingResult.message}</Typography>
            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
              Please confirm your appointment within 2 minutes to secure your slot.
            </Typography>
            <Button
              variant="contained"
              sx={{ mt: 2 }}
              onClick={() => navigate('/')}
            >
              Return to Home
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Typography variant="h6" gutterBottom>
                Patient Information
              </Typography>
              
              {/* Simplified layout without Grid to avoid errors */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <TextField
                    fullWidth
                    label="Patient ID"
                    name="patientId"
                    value={formData.patientId}
                    onChange={handleInputChange}
                    required
                    sx={{ flex: 1, minWidth: '200px' }}
                  />
                  <TextField
                    fullWidth
                    label="Patient Name"
                    name="patientName"
                    value={formData.patientName}
                    onChange={handleInputChange}
                    sx={{ flex: 1, minWidth: '200px' }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    sx={{ flex: 1, minWidth: '200px' }}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    sx={{ flex: 1, minWidth: '200px' }}
                  />
                </Box>
                
                <TextField
                  fullWidth
                  label="Symptoms / Reason for Visit"
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  multiline
                  rows={3}
                />
              </Box>

              {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}

              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                  {loading ? 'Processing...' : 'Reserve Appointment'}
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default BookingPage;