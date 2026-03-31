import mongoose from 'mongoose';

const doctorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      enum: [
        'General Practice',
        'Cardiology',
        'Dermatology',
        'Orthopedics',
        'Neurology',
        'Psychiatry',
        'Pediatrics',
        'Gynecology',
        'Dentistry',
        'Ophthalmology',
        'Other',
      ],
    },
    licenseNumber: {
      type: String,
      default: () => `PENDING-${Math.floor(100000 + Math.random() * 900000)}`,
    },
    yearsOfExperience: {
      type: Number,
    },
    consultationFee: {
      type: Number,
    },
    biodata: String,
    qualifications: [String],
    availableSlots: [
      {
        day: String, // Monday, Tuesday, etc.
        startTime: String, // HH:MM
        endTime: String,
        isAvailable: Boolean,
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    totalAppointments: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    bankDetails: {
      bankName: String,
      accountNumber: String,
      accountHolder: String,
      routingNumber: String,
    },
  },
  { timestamps: true }
);

const DoctorProfile = mongoose.model('DoctorProfile', doctorProfileSchema);
export default DoctorProfile;
