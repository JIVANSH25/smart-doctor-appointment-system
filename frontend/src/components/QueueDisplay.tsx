import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Badge,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import RefreshIcon from '@mui/icons-material/Refresh';

interface QueueItem {
  id: number;
  patient_name: string;
  queue_position: number;
  appointment_time: string;
  symptoms: string;
}

interface QueueDisplayProps {
  appointmentId?: number;
  doctorId?: number;
  onRefresh?: () => void;
  refreshInterval?: number;
}

const QueueDisplay: React.FC<QueueDisplayProps> = ({
  appointmentId,
  doctorId,
  onRefresh,
  refreshInterval = 30000, // 30 seconds
}) => {
  const [queueData, setQueueData] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPosition, setCurrentPosition] = useState<number | null>(null);

  const fetchQueueData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // This would be replaced with actual API call
      // For now, we'll use mock data
      const mockData: QueueItem[] = [
        { id: 1, patient_name: 'John Doe', queue_position: 1, appointment_time: '10:00 AM', symptoms: 'Fever' },
        { id: 2, patient_name: 'Jane Smith', queue_position: 2, appointment_time: '10:15 AM', symptoms: 'Cough' },
        { id: 3, patient_name: 'Alice Johnson', queue_position: 3, appointment_time: '10:30 AM', symptoms: 'Headache' },
      ];
      
      setQueueData(mockData);
      
      // If we have an appointmentId, find current position
      if (appointmentId) {
        const current = mockData.find(item => item.id === appointmentId);
        setCurrentPosition(current?.queue_position || null);
      }
    } catch (err) {
      setError('Failed to load queue data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueData();
    
    // Set up auto-refresh if interval is provided
    if (refreshInterval > 0) {
      const intervalId = setInterval(fetchQueueData, refreshInterval);
      return () => clearInterval(intervalId);
    }
  }, [appointmentId, doctorId, refreshInterval]);

  const handleRefresh = () => {
    fetchQueueData();
    if (onRefresh) onRefresh();
  };

  const calculateWaitTime = (position: number) => {
    // Assuming 15 minutes per appointment
    return position * 15;
  };

  if (loading && queueData.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        action={
          <Button color="inherit" size="small" onClick={handleRefresh}>
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box display="flex" alignItems="center">
            <AccessTimeIcon sx={{ mr: 1 }} />
            <Typography variant="h6">
              Current Queue
            </Typography>
          </Box>
          <Button
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
            size="small"
          >
            Refresh
          </Button>
        </Box>

        {currentPosition !== null && (
          <Alert 
            severity="info" 
            sx={{ mb: 2 }}
            icon={<Badge badgeContent={currentPosition} color="primary" />}
          >
            <Typography>
              <strong>Your Position:</strong> {currentPosition}
              <br />
              <strong>Estimated Wait:</strong> {calculateWaitTime(currentPosition)} minutes
            </Typography>
          </Alert>
        )}

        {queueData.length === 0 ? (
          <Alert severity="info">
            No patients in the queue at the moment.
          </Alert>
        ) : (
          <List>
            {queueData.map((item) => (
              <ListItem 
                key={item.id}
                sx={{
                  backgroundColor: item.id === appointmentId ? 'action.selected' : 'transparent',
                  borderRadius: 1,
                  mb: 1,
                }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {item.queue_position}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="subtitle1">
                        {item.patient_name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.appointment_time}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" component="span">
                        <PersonIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                        Position: {item.queue_position}
                      </Typography>
                      {item.symptoms && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          Symptoms: {item.symptoms}
                        </Typography>
                      )}
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}

        <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Total in queue:</strong> {queueData.length} patients
            <br />
            <strong>Estimated consultation time:</strong> 15 minutes per patient
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default QueueDisplay;