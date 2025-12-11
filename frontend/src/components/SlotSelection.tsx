import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Alert,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

interface Slot {
  id: number;
  doctor_id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: 'AVAILABLE' | 'LOCKED' | 'BOOKED';
  doctor_name: string;
  specialization: string;
}

interface SlotSelectionProps {
  slots: Slot[];
  doctorName: string;
  onSelectSlot: (slotId: number) => void;
  isLoading?: boolean;
}

const SlotSelection: React.FC<SlotSelectionProps> = ({
  slots,
  doctorName,
  onSelectSlot,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <Typography>Loading slots...</Typography>
      </Box>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <CalendarMonthIcon sx={{ mr: 1 }} />
          <Typography variant="h6">
            Available Slots for {doctorName} ({slots.length})
          </Typography>
        </Box>
        
        {slots.length === 0 ? (
          <Alert severity="info">
            No available slots at the moment. Please check back later.
          </Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {slots.map((slot) => (
              <Card key={slot.id} variant="outlined">
                <CardContent>
                  <Typography>
                    <strong>Date:</strong> {slot.date}
                  </Typography>
                  <Typography>
                    <strong>Time:</strong> {slot.start_time} - {slot.end_time}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {slot.specialization}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => onSelectSlot(slot.id)}
                    disabled={slot.status !== 'AVAILABLE'}
                  >
                    {slot.status === 'AVAILABLE' ? 'Book This Slot' : 
                     slot.status === 'LOCKED' ? 'Temporarily Reserved' : 'Booked'}
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default SlotSelection;