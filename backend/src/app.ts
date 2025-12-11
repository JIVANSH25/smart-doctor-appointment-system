import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, pool } from './config/database';
import { createTables } from './models/database';
import doctorRoutes from './routes/doctorRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import queueRoutes from './routes/queueRoutes';
import patientRoutes from './routes/patientRoutes';
import path from 'path'; // ✅ ADDED for Vercel

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ UPDATED: CORS for Vercel
const allowedOrigins = [
  'http://localhost:3001', 
  'http://localhost:3000',
  'https://doctor-appointment-system.vercel.app', // Your Vercel URL
  'https://*.vercel.app' // All Vercel deployments
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'production') {
      return callback(null, true);
    } else {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ UPDATED: Root route for Vercel
app.get('/', (req, res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const frontendUrl = isProduction 
    ? 'https://doctor-appointment-system.vercel.app' 
    : 'http://localhost:3001';
  
  res.status(200).json({
    message: 'Welcome to Smart Doctor Appointment System API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      root: 'GET /',
      health: 'GET /api/health',
      doctors: 'GET /api/doctors',
      patients: 'GET /api/patients',
      appointments: 'GET /api/appointments/slots/:doctorId',
      booking: 'POST /api/appointments/:doctorId/reserve',
      admin: 'POST /api/appointments/slots'
    },
    frontend: frontendUrl,
    deployed: isProduction ? 'Vercel' : 'Local'
  });
});

// Routes (NO CHANGES - keep all your routes)
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/patients', patientRoutes);

// Health check (NO CHANGES)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Smart Doctor Appointment System',
    database: 'PostgreSQL',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    deployed: process.env.NODE_ENV === 'production' ? 'Vercel' : 'Local'
  });
});

// 404 handler (NO CHANGES)
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    availableRoutes: [
      'GET /',
      'GET /api/health',
      'GET /api/doctors',
      'GET /api/patients',
      'GET /api/appointments/slots/:doctorId',
      'POST /api/appointments/:doctorId/reserve',
      'POST /api/appointments/slots'
    ]
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // ✅ UPDATED: Skip database for Vercel if no connection
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      console.log('⚠️ Running in production without database - using mock data');
      app.listen(PORT, () => {
        console.log(`✅ Server running on Vercel (no database)`);
        console.log(`✅ Health check: /api/health`);
      });
    } else {
      // Normal startup with database
      await connectDB();
      await createTables();
      
      // Seed initial data
      await seedInitialData();
      
      app.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`);
        console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`✅ Root endpoint: /`);
        console.log(`✅ Health check: /api/health`);
      });
    }
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    
    // ✅ ADDED: For Vercel, start anyway without database
    if (process.env.NODE_ENV === 'production') {
      console.log('⚠️ Starting server without database connection');
      app.listen(PORT, () => {
        console.log(`✅ Server running in fallback mode`);
      });
    } else {
      process.exit(1);
    }
  }
};

// Seed initial data (NO CHANGES - works same)
async function seedInitialData() {
  try {
    // Check if doctors exist
    const doctorCount = await pool.query('SELECT COUNT(*) FROM doctors');
    const patientCount = await pool.query('SELECT COUNT(*) FROM patients');
    
    if (parseInt(doctorCount.rows[0].count) < 10) {
      console.log('🌱 Seeding doctors data...');
      
      // Add more doctors (10 total)
      await pool.query(`
        INSERT INTO doctors (name, specialization, consultation_fee, email, phone) 
        VALUES 
        ('Dr. Sarah Johnson', 'Cardiology', 1500.00, 'sarah.j@clinic.com', '+1234567890'),
        ('Dr. Michael Chen', 'Neurology', 2000.00, 'michael.c@clinic.com', '+1234567891'),
        ('Dr. Priya Sharma', 'Pediatrics', 1200.00, 'priya.s@clinic.com', '+1234567892'),
        ('Dr. Robert Kim', 'Orthopedics', 1800.00, 'robert.k@clinic.com', '+1234567893'),
        ('Dr. Emily Wilson', 'Dermatology', 1800.00, 'emily.w@clinic.com', '+1234567894'),
        ('Dr. David Patel', 'Psychiatry', 2500.00, 'david.p@clinic.com', '+1234567895'),
        ('Dr. Lisa Wang', 'Endocrinology', 2200.00, 'lisa.w@clinic.com', '+1234567896'),
        ('Dr. James Miller', 'Gastroenterology', 1900.00, 'james.m@clinic.com', '+1234567897'),
        ('Dr. Maria Garcia', 'Oncology', 3000.00, 'maria.g@clinic.com', '+1234567898'),
        ('Dr. Thomas Lee', 'Rheumatology', 2100.00, 'thomas.l@clinic.com', '+1234567899')
        ON CONFLICT (email) DO NOTHING
      `);
      
      console.log(`✅ ${doctorCount.rows[0].count === '0' ? '10' : 'Additional'} doctors seeded`);
    }

    if (parseInt(patientCount.rows[0].count) < 10) {
      console.log('🌱 Seeding patients data...');
      
      // Add more patients (10 total)
      await pool.query(`
        INSERT INTO patients (name, email, phone, date_of_birth) 
        VALUES 
        ('John Doe', 'john@example.com', '+1234567800', '1990-01-15'),
        ('Jane Smith', 'jane@example.com', '+1234567801', '1985-06-22'),
        ('Alex Johnson', 'alex@example.com', '+1234567802', '1978-11-30'),
        ('Sarah Williams', 'sarah@example.com', '+1234567803', '1992-03-14'),
        ('Mike Brown', 'mike@example.com', '+1234567804', '1988-07-09'),
        ('Emily Davis', 'emily@example.com', '+1234567805', '1995-12-25'),
        ('David Wilson', 'david@example.com', '+1234567806', '1982-09-18'),
        ('Lisa Taylor', 'lisa@example.com', '+1234567807', '1991-04-30'),
        ('Robert Clark', 'robert@example.com', '+1234567808', '1975-08-12'),
        ('Maria Martinez', 'maria@example.com', '+1234567809', '1989-02-28')
        ON CONFLICT (email) DO NOTHING
      `);
      
      console.log(`✅ ${patientCount.rows[0].count === '0' ? '10' : 'Additional'} patients seeded`);
    }

    // Create some appointment slots for doctors
    await createSampleAppointmentSlots();

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
}

// Create sample appointment slots (NO CHANGES)
async function createSampleAppointmentSlots() {
  try {
    const slotCount = await pool.query('SELECT COUNT(*) FROM appointment_slots');
    
    if (parseInt(slotCount.rows[0].count) === 0) {
      console.log('🌱 Creating sample appointment slots...');
      
      // Get doctor IDs
      const doctors = await pool.query('SELECT id FROM doctors LIMIT 5');
      
      // Create slots for next 7 days
      for (const doctor of doctors.rows) {
        const doctorId = doctor.id;
        
        // Create slots for next 7 days
        for (let day = 1; day <= 7; day++) {
          const date = new Date();
          date.setDate(date.getDate() + day);
          const dateStr = date.toISOString().split('T')[0];
          
          // Create 3 slots per day (9am, 10am, 11am)
          for (let hour = 9; hour <= 11; hour++) {
            const startTime = `${hour.toString().padStart(2, '0')}:00`;
            const endTime = `${hour.toString().padStart(2, '0')}:30`;
            
            await pool.query(`
              INSERT INTO appointment_slots 
              (doctor_id, date, start_time, end_time, status) 
              VALUES ($1, $2, $3, $4, 'AVAILABLE')
              ON CONFLICT (doctor_id, date, start_time) DO NOTHING
            `, [doctorId, dateStr, startTime, endTime]);
          }
        }
      }
      
      console.log('✅ Sample appointment slots created');
    }
  } catch (error) {
    console.error('❌ Error creating appointment slots:', error);
  }
}

startServer();

export default app;