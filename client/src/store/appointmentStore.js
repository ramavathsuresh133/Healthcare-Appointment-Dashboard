import { create } from 'zustand';

export const useAppointmentStore = create((set) => ({
  appointments: [],
  upcomingAppointments: [],
  selectedAppointment: null,

  setAppointments: (appointments) => {
    set({ appointments });
  },

  setUpcomingAppointments: (appointments) => {
    set({ upcomingAppointments: appointments });
  },

  addAppointment: (appointment) => {
    set((state) => ({
      appointments: [appointment, ...state.appointments],
    }));
  },

  updateAppointment: (appointmentId, updates) => {
    set((state) => ({
      appointments: state.appointments.map((apt) =>
        apt._id === appointmentId ? { ...apt, ...updates } : apt
      ),
      selectedAppointment:
        state.selectedAppointment?._id === appointmentId
          ? { ...state.selectedAppointment, ...updates }
          : state.selectedAppointment,
    }));
  },

  cancelAppointment: (appointmentId) => {
    set((state) => ({
      appointments: state.appointments.filter((apt) => apt._id !== appointmentId),
    }));
  },

  setSelectedAppointment: (appointment) => {
    set({ selectedAppointment: appointment });
  },

  clearSelected: () => {
    set({ selectedAppointment: null });
  },
}));
