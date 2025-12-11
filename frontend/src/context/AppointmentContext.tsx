import React, { createContext, useState, useContext, ReactNode } from 'react';

interface AppointmentContextType {
  selectedDoctor: any | null;
  selectedSlot: any | null;
  bookingRef: string | null;
  setSelectedDoctor: (doctor: any) => void;
  setSelectedSlot: (slot: any) => void;
  setBookingRef: (ref: string) => void;
  clearSelection: () => void;
}

const AppointmentContext = createContext<AppointmentContextType | undefined>(undefined);

export const useAppointment = () => {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error('useAppointment must be used within AppointmentProvider');
  }
  return context;
};

interface AppointmentProviderProps {
  children: ReactNode;
}

export const AppointmentProvider: React.FC<AppointmentProviderProps> = ({ children }) => {
  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<any | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const clearSelection = () => {
    setSelectedDoctor(null);
    setSelectedSlot(null);
    setBookingRef(null);
  };

  return (
    <AppointmentContext.Provider
      value={{
        selectedDoctor,
        selectedSlot,
        bookingRef,
        setSelectedDoctor,
        setSelectedSlot,
        setBookingRef,
        clearSelection,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
};