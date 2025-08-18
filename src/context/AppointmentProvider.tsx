import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { PropsWithChildren } from "react";
import type { Appointment } from "../types";
import { createAppointment as apiCreateAppointment } from "../services/appointments";
import { ALL_SLOTS } from "../data/doctors";

export type AppointmentsCtx = {
  appointments: Appointment[];
  addAppointment: (a: Omit<Appointment, "id">) => Promise<void>;
  editAppointment: (id: string, patch: Partial<Appointment>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  getAvailableSlots: (doctorName: string, date: string) => string[];
  loading: boolean;
  error: string | null;
};

// 👉 Ensure this is a **named export**
export const AppointmentContext = createContext<AppointmentsCtx | null>(null);

const LS_KEY = "appointments";

function readFromStorage(): Appointment[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Appointment[]) : [];
  } catch {
    return [];
  }
}

function writeToStorage(list: Appointment[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {}
}

export const AppointmentProvider: React.FC<PropsWithChildren> = ({
  children,
}) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAppointments(readFromStorage());
  }, []);

  useEffect(() => {
    writeToStorage(appointments);
  }, [appointments]);

  const getAvailableSlots: AppointmentsCtx["getAvailableSlots"] = (
    doctorName,
    date
  ) => {
    if (!doctorName || !date) return [];
    const booked = new Set(
      appointments
        .filter((a) => a.doctorName === doctorName && a.date === date)
        .map((a) => a.slot)
    );
    return ALL_SLOTS.filter((s) => !booked.has(s));
  };

  const addAppointment: AppointmentsCtx["addAppointment"] = async (a) => {
    setError(null);
    setLoading(true);
    try {
      const created = await apiCreateAppointment({
        name: a.name,
        doctorId: a.doctorId,
        doctorName: a.doctorName,
        date: a.date,
        slot: a.slot,
        purpose: a.purpose,
      });
      setAppointments((prev) => [created, ...prev]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || "Failed to create appointment");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const editAppointment: AppointmentsCtx["editAppointment"] = async (
    id,
    patch
  ) => {
    setAppointments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...patch, id: item.id } : item
      )
    );
  };

  const deleteAppointment: AppointmentsCtx["deleteAppointment"] = async (
    id
  ) => {
    setAppointments((prev) => prev.filter((x) => x.id !== id));
  };

  const value = useMemo<AppointmentsCtx>(
    () => ({
      appointments,
      addAppointment,
      editAppointment,
      deleteAppointment,
      getAvailableSlots,
      loading,
      error,
    }),
    [appointments, loading, error]
  );

  return (
    <AppointmentContext.Provider value={value}>
      {children}
    </AppointmentContext.Provider>
  );
};

// Optional direct hook
export function useAppointmentsFromProvider() {
  const ctx = useContext(AppointmentContext);
  if (!ctx)
    throw new Error(
      "useAppointments must be used within an AppointmentProvider"
    );
  return ctx;
}
