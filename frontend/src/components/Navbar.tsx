import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
} from '@mui/material';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

const Navbar: React.FC = () => {
  const location = useLocation();

  return (
    <AppBar position="static">
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <MedicalServicesIcon sx={{ mr: 2 }} />
          
          <Typography
            variant="h6"
            noWrap
            component={RouterLink}
            to="/"
            sx={{
              mr: 4,
              fontWeight: 700,
              color: 'inherit',
              textDecoration: 'none',
              flexGrow: { xs: 1, sm: 0 },
            }}
          >
            MediBook
          </Typography>

          <Box sx={{ flexGrow: 1, display: 'flex' }}>
            <Button
              component={RouterLink}
              to="/"
              color="inherit"
              sx={{ 
                mx: 1,
                backgroundColor: location.pathname === '/' ? 'rgba(255,255,255,0.1)' : 'transparent'
              }}
            >
              Doctors
            </Button>
            <Button
              component={RouterLink}
              to="/admin"
              color="inherit"
              startIcon={<AdminPanelSettingsIcon />}
              sx={{ 
                mx: 1,
                backgroundColor: location.pathname === '/admin' ? 'rgba(255,255,255,0.1)' : 'transparent'
              }}
            >
              Admin
            </Button>
          </Box>

          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Smart Doctor Appointment System
          </Typography>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;