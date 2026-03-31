import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema(
    {
        doctorId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
        amount: {
            type: Number,
            required: [true, 'Please provide amount'],
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending',
        },
        bankDetails: {
            accountNumber: String,
            bankName: String,
            accountHolder: String,
        },
        transactionId: String,
        processedAt: Date,
    },
    { timestamps: true }
);

withdrawalSchema.index({ doctorId: 1, status: 1 });

const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema);
export default Withdrawal;
