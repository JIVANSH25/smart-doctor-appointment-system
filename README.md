# Smart Doctor Appointment & Queue Management System

## 🏥 Project Overview
A comprehensive healthcare appointment management system that handles doctor appointments with real-time queue management, concurrency control, and smart scheduling features. Built for the Modex Assessment with a focus on healthcare innovation.

### 🎯 **Key Innovations (What Makes This Project Stand Out)**
1. **Smart Queue Management** - Real-time position tracking with estimated wait times
2. **Two-Phase Booking System** - Prevents overbooking with atomic Redis locks
3. **Healthcare-Focused Design** - Patient symptoms tracking, medical history, follow-up appointments
4. **Concurrent Booking Safety** - Handles multiple booking requests without race conditions
5. **Automatic Expiry System** - Releases unconfirmed slots after 2 minutes

## 📁 Project Structure

```
doctor-appointment-system/
├── backend/                    # Node.js + TypeScript Backend
│   ├── src/
│   │   ├── config/            # Database configuration
│   │   ├── controllers/       # Route controllers
│   │   ├── models/           # Database models & schemas
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   ├── utils/            # Helper functions
│   │   ├── jobs/             # Background jobs (expiry)
│   │   └── app.ts            # Main application
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── frontend/                  # React + TypeScript Frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context
│   │   ├── services/        # API services
│   │   ├── types/           # TypeScript definitions
│   │   └── App.tsx          # Main app component
│   ├── package.json
│   └── tsconfig.json
└── README.md                 # This file
```

## 🚀 **Features Implemented**

### **Backend Features**
- **Doctor Management**: CRUD operations for doctors with specializations
- **Patient Management**: Complete patient profiles with medical history
- **Appointment Booking**: Two-phase booking (Reserve → Confirm)
- **Queue Management**: Real-time queue positions and wait times
- **Concurrency Control**: Redis-based atomic locks prevent overbooking
- **Auto-expiry**: Unconfirmed bookings expire after 2 minutes
- **Admin Functions**: Create appointment slots, view queues
- **Comprehensive APIs**: RESTful endpoints with proper error handling

### **Frontend Features**
- **Doctor Listing**: View all available doctors with specializations
- **Slot Selection**: Visual calendar-based slot booking
- **Patient Registration**: Complete patient information forms
- **Queue Dashboard**: Real-time queue position and wait time display
- **Admin Panel**: Create/manage appointment slots
- **Responsive Design**: Works on mobile and desktop
- **Error Handling**: User-friendly error messages and validation

## 🛠️ **Tech Stack**

### **Backend**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with pg library
- **Caching/Queue**: Redis (for locks and queues)
- **Background Jobs**: Bull queue for expiry processing
- **Validation**: Built-in with TypeScript interfaces
- **Environment**: dotenv for configuration

### **Frontend**
- **Framework**: React 18 with TypeScript
- **UI Library**: Material-UI (MUI) for components
- **Routing**: React Router DOM v6
- **State Management**: React Context API
- **HTTP Client**: Axios for API calls
- **Build Tool**: Create React App

## 📋 **Database Schema**

```sql
-- Core Tables:
-- 1. doctors (id, name, specialization, consultation_fee, email, phone)
-- 2. patients (id, name, email, phone, date_of_birth, address, gender)
-- 3. appointment_slots (id, doctor_id, date, start_time, end_time, status)
-- 4. appointments (id, patient_id, slot_id, doctor_id, booking_reference, status, queue_position)
```

## 🔧 **Setup Instructions**

### **Prerequisites**
- Node.js (v18 or higher)
- PostgreSQL (v15 or higher)
- Redis (v7 or higher)
- Git

### **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env  # Update with your credentials
npm run dev
```

### **Frontend Setup**
```bash
cd frontend
npm install
npm start
```

### **Database Setup**
```sql
CREATE DATABASE doctor_appointments;
CREATE USER appointment_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE doctor_appointments TO appointment_user;
```

## 📚 **API Documentation**

### **Core Endpoints**
- `GET /` - API welcome and documentation
- `GET /api/health` - Health check
- `GET /api/doctors` - List all doctors
- `GET /api/patients` - List all patients
- `GET /api/appointments/slots/:doctorId` - Get available slots
- `POST /api/appointments/:doctorId/reserve` - Reserve appointment
- `POST /api/appointments/confirm` - Confirm appointment
- `GET /api/queue/doctor/:doctorId` - Get doctor's queue
- `POST /api/appointments/slots` - Create slot (admin)

### **Sample API Calls**
```bash
# Get all doctors
curl http://localhost:3000/api/doctors

# Reserve appointment
curl -X POST http://localhost:3000/api/appointments/1/reserve \
  -H "Content-Type: application/json" \
  -d '{"slotId":1,"patientId":1,"symptoms":"Fever"}'
```

## 🎨 **Frontend Features in Detail**

### **User Flow**
1. **Browse Doctors** → View list of available doctors with specializations
2. **Select Doctor** → See doctor details and available time slots
3. **Choose Slot** → Select from available appointment times
4. **Enter Details** → Fill patient information and symptoms
5. **Confirm Booking** → Two-step confirmation process
6. **Track Queue** → View real-time position and estimated wait time

### **Admin Features**
- Create new appointment slots for doctors
- View current queues for each doctor
- Manage patient appointments
- Monitor system health

## 🔒 **Concurrency & Scalability Solutions**

### **How We Prevent Overbooking**
1. **Redis Atomic Locks**: Lua scripts ensure only one booking per slot
2. **Two-Phase Commit**: Reserve → Confirm pattern
3. **Database Transactions**: PostgreSQL transactions with row locking
4. **Background Expiry**: Automatic release of unconfirmed slots

### **Scalability Features**
- **Database Sharding**: Ready for horizontal scaling by doctor_id
- **Redis Caching**: Frequently accessed data (doctor profiles, available slots)
- **Message Queues**: Decouple background jobs (notifications, expiry)
- **Stateless APIs**: Easy horizontal scaling of backend services

## 🧪 **Testing the System**

### **Test Concurrency Safety**
```bash
# Simulate concurrent bookings
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/appointments/1/reserve \
    -H "Content-Type: application/json" \
    -d '{"slotId":1,"patientId":'$i',"symptoms":"Test"}' &
done
```

### **Test Auto-Expiry**
1. Reserve a slot (status: PENDING)
2. Wait 2+ minutes without confirming
3. Check slot becomes available again

## 📊 **Deployment**

### **Backend Deployment (Railway/Render)**
```bash
# Set environment variables:
DB_HOST=your_postgres_host
DB_PORT=5432
DB_NAME=doctor_appointments
DB_USER=your_user
DB_PASSWORD=your_password
REDIS_URL=your_redis_url
PORT=3000
```

### **Frontend Deployment (Vercel/Netlify)**
```bash
# Build command:
npm run build

# Environment variable:
REACT_APP_API_URL=https://your-backend-url.com
```

## 🎯 **What Makes This Project Unique**

### **Innovation Points**
1. **Healthcare-Specific Features**
   - Symptoms tracking for better diagnosis preparation
   - Medical history integration
   - Follow-up appointment system
   - Emergency contact information

2. **Technical Excellence**
   - Proper concurrency handling (not just database transactions)
   - Real-time queue updates
   - Comprehensive error handling
   - Clean, maintainable code structure

3. **User Experience**
   - Estimated wait times
   - Clear booking status (PENDING → CONFIRMED)
   - Visual slot selection
   - Mobile-responsive design


## 👥 **Contributing**

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🙏 **Acknowledgments**

- Modex Assessment Team for the challenging problem statement
- Healthcare professionals for workflow insights
- Open source community for excellent tools and libraries

## 📞 **Support**

For support, email [anandjivansh@gmail.com] or create an issue in the GitHub repository.

---

**⭐ If you found this project helpful, please give it a star on GitHub!**