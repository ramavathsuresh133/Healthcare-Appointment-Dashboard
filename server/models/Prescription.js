import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    patientId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    medications: [
      {
        name: {
          type: String,
          required: true,
        },
        dosage: {
          type: String,
          required: true,
        },
        frequency: {
          type: String,
          required: true,
        },
        duration: String,
        instructions: String,
      },
    ],
    diagnosis: {
      type: String,
      required: true,
    },
    followUpDate: Date,
    tests: [
      {
        name: String,
        description: String,
        priority: {
          type: String,
          enum: ['urgent', 'normal'],
        },
      },
    ],
    notes: String,
    pdfUrl: String,
  },
  { timestamps: true }
);

prescriptionSchema.index({ appointmentId: 1 });
prescriptionSchema.index({ patientId: 1 });

const Prescription = mongoose.model('Prescription', prescriptionSchema);
export default Prescription;
