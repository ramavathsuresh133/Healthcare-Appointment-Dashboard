import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Please provide appointment date'],
    },
    time: {
      type: String, // HH:MM format
      required: [true, 'Please provide appointment time'],
    },
    duration: {
      type: Number,
      default: 30, // in minutes
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
      default: 'pending',
    },
    type: {
      type: String,
      enum: ['in-person', 'video', 'phone'],
      required: true,
    },
    reason: String,
    symptoms: [String],
    notes: String,
    prescription: {
      type: mongoose.Schema.ObjectId,
      ref: 'Prescription',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Payment',
    },
    consultationFee: Number,
    reminderSent: {
      type: Boolean,
      default: false,
    },
    cancelledBy: {
      type: String,
      enum: ['doctor', 'patient', 'admin'],
    },
    cancellationReason: String,
  },
  { timestamps: true }
);

appointmentSchema.index({ patientId: 1, doctorId: 1 });
appointmentSchema.index({ date: 1 });
appointmentSchema.index({ status: 1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
