import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Appointment',
      required: true,
    },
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
    amount: {
      type: Number,
      required: [true, 'Please provide amount'],
    },
    currency: {
      type: String,
      default: 'USD',
    },
    stripeTransactionId: String,
    stripePaymentIntentId: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'wallet', 'insurance'],
      default: 'card',
    },
    refundedAmount: {
      type: Number,
      default: 0,
    },
    refundReason: String,
    paymentDate: Date,
    refundDate: Date,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

paymentSchema.index({ patientId: 1, status: 1 });
paymentSchema.index({ doctorId: 1 });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
