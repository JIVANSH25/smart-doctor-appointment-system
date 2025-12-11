import React, { useState } from 'react';
import {
  TextField,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Box,
  Typography,
} from '@mui/material';

interface BookingFormProps {
  slotId: number;
  doctorId: number;
  onSubmit: (bookingData: {
    slotId: number;
    patientId: number;
    symptoms: string;
  }) => Promise<{ success: boolean; message?: string }>;
  onBack: () => void;
}

const BookingForm: React.FC<BookingFormProps> = ({
  slotId,
  doctorId,
  onSubmit,
  onBack,
}) => {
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
        slotId,
        patientId: parseInt(formData.patientId) || 1,
        symptoms: formData.symptoms,
      };

      const result = await onSubmit(bookingData);
      
      if (result.success) {
        setBookingResult(result);
      } else {
        setError(result.message || 'Booking failed');
      }
    } catch (err: any) {
      setError(err.message || 'Booking failed');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (bookingResult) {
    return (
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" color="success.main" gutterBottom>
            ✅ Appointment Reserved Successfully!
          </Typography>
          <Typography><strong>Status:</strong> {bookingResult.message}</Typography>
          {bookingResult.bookingRef && (
            <Typography><strong>Booking Reference:</strong> {bookingResult.bookingRef}</Typography>
          )}
          <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
            Please confirm your appointment within 2 minutes to secure your slot.
          </Typography>
          <Button
            variant="contained"
            sx={{ mt: 2 }}
            onClick={onBack}
          >
            Return to Doctors
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <Typography variant="h6" gutterBottom>
            Patient Information
          </Typography>
          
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

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              variant="outlined"
              onClick={onBack}
            >
              Back
            </Button>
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
  );
};

export default BookingForm;