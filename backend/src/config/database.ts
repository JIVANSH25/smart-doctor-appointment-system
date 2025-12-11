import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// ✅ UPDATED: For Vercel deployment
const getPoolConfig = () => {
  // For Vercel production with DATABASE_URL
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      }
    };
  }
  
  // For local development
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'doctor_appointments',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  };
};

export const pool = new Pool(getPoolConfig());

export const connectDB = async () => {
  try {
    // ✅ ADDED: Skip in Vercel if no database
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      console.log('⚠️ Skipping database connection in Vercel (no DATABASE_URL)');
      return;
    }
    
    await pool.connect();
    console.log('✅ PostgreSQL connected successfully');
  } catch (error) {
    console.error('❌ PostgreSQL connection error:', error);
    
    // ✅ ADDED: Don't exit in production
    if (process.env.NODE_ENV === 'production') {
      console.log('⚠️ Continuing without database connection');
    } else {
      process.exit(1);
    }
  }
};