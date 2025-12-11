import React, { useState } from 'react';
import { createSlot } from '../services/api';
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Alert,
  Box,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

const AdminPage: React.FC = () => {
  const [formData, setFormData] = useState({
    doctorId: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.doctorId || !formData.date || !formData.startTime || !formData.endTime) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const slotData = {
        doctorId: parseInt(formData.doctorId),
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
      };

      const response = await createSlot(slotData);
      
      if (response.data.success) {
        setResult(response.data);
        setFormData({
          doctorId: '',
          date: '',
          startTime: '',
          endTime: '',
        });
      } else {
        setError(response.data.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create slot');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Admin Panel - Create Appointment Slots
      </Typography>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom>
              Create New Slot
            </Typography>

            {/* Simplified layout without Grid to avoid errors */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  fullWidth
                  label="Doctor ID"
                  name="doctorId"
                  value={formData.doctorId}
                  onChange={handleInputChange}
                  required
                  type="number"
                  sx={{ flex: 1, minWidth: '200px' }}
                />
                <TextField
                  fullWidth
                  label="Date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                  type="date"
                  sx={{ flex: 1, minWidth: '200px' }}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  fullWidth
                  label="Start Time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleInputChange}
                  required
                  type="time"
                  sx={{ flex: 1, minWidth: '200px' }}
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  fullWidth
                  label="End Time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleInputChange}
                  required
                  type="time"
                  sx={{ flex: 1, minWidth: '200px' }}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}

            {result && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Slot created successfully! Slot ID: {result.data.id}
              </Alert>
            )}

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
              >
                {loading ? 'Creating...' : 'Create Slot'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
};

export default AdminPage;