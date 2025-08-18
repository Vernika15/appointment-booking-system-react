import { http } from "../lib/http";
import type { Appointment } from "../types";
import type { ApiAppointment, CreateAppointmentBody } from "../types/api";
import { toAppointment } from "../utils/mappers";

export async function createAppointment(
  body: CreateAppointmentBody
): Promise<Appointment> {
  const { data } = await http.post<ApiAppointment>("/appointments", body);
  return toAppointment(data);
}
