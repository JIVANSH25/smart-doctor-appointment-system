const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'doctor_appointments',
  user: process.env.DB_USER || 'appointment_user',
  password: process.env.DB_PASSWORD || 'appointment123',
});

const doctors = [
  { name: 'Dr. Emily Wilson', specialization: 'Dermatology', fee: 1800, email: 'emily.w@clinic.com', phone: '+1234567894' },
  { name: 'Dr. David Patel', specialization: 'Psychiatry', fee: 2500, email: 'david.p@clinic.com', phone: '+1234567895' },
  { name: 'Dr. Lisa Wang', specialization: 'Endocrinology', fee: 2200, email: 'lisa.w@clinic.com', phone: '+1234567896' },
  { name: 'Dr. James Miller', specialization: 'Gastroenterology', fee: 1900, email: 'james.m@clinic.com', phone: '+1234567897' },
  { name: 'Dr. Maria Garcia', specialization: 'Oncology', fee: 3000, email: 'maria.g@clinic.com', phone: '+1234567898' },
  { name: 'Dr. Thomas Lee', specialization: 'Rheumatology', fee: 2100, email: 'thomas.l@clinic.com', phone: '+1234567899' },
  { name: 'Dr. Sophia Chen', specialization: 'Ophthalmology', fee: 1700, email: 'sophia.c@clinic.com', phone: '+1234567900' },
  { name: 'Dr. Robert Brown', specialization: 'Urology', fee: 2300, email: 'robert.b@clinic.com', phone: '+1234567901' },
  { name: 'Dr. Olivia Taylor', specialization: 'Pulmonology', fee: 2400, email: 'olivia.t@clinic.com', phone: '+1234567902' },
  { name: 'Dr. William Anderson', specialization: 'Nephrology', fee: 2600, email: 'william.a@clinic.com', phone: '+1234567903' },
];

async function seedDoctors() {
  try {
    console.log('🌱 Seeding doctors...');
    
    for (const doctor of doctors) {
      const result = await pool.query(
        `INSERT INTO doctors (name, specialization, consultation_fee, email, phone) 
         VALUES ($1, $2, $3, $4, $5) 
         ON CONFLICT (email) DO NOTHING`,
        [doctor.name, doctor.specialization, doctor.fee, doctor.email, doctor.phone]
      );
      
      if (result.rowCount > 0) {
        console.log(`✅ Added: ${doctor.name}`);
      } else {
        console.log(`⚠️  Skipped (already exists): ${doctor.name}`);
      }
    }
    
    console.log('✅ Doctor seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding doctors:', error);
    process.exit(1);
  }
}

seedDoctors();