// What backend returns when an appointment is created
export type ApiAppointment = {
  _id?: string; // if Mongo style
  id?: string; // some servers return 'id' instead
  name: string;
  doctorId?: string;
  doctorName: string;
  date: string;
  slot: string;
  purpose: string;
  createdAt?: string;
  updatedAt?: string;
};

// Payload for create
export type CreateAppointmentBody = {
  name: string;
  doctorId?: string;
  doctorName: string;
  date: string; // '2025-08-04'
  slot: string; // '09:00 AM'
  purpose: string;
};
