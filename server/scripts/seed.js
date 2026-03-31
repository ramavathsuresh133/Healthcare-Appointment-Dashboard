import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';

dotenv.config();

const doctorsData = [
    {
        name: 'Sarah Chen',
        email: 'sarah.chen@example.com',
        specialization: 'Cardiology',
        experience: 12,
        fee: 150,
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop',
        bio: 'Specialist in interventional cardiology with over 12 years of experience.'
    },
    {
        name: 'Michael Ross',
        email: 'michael.ross@example.com',
        specialization: 'Dermatology',
        experience: 8,
        fee: 100,
        avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop',
        bio: 'Board-certified dermatologist focusing on medical and cosmetic skin care.'
    },
    {
        name: 'Emily Watson',
        email: 'emily.watson@example.com',
        specialization: 'Neurology',
        experience: 15,
        fee: 200,
        avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop',
        bio: 'Dedicated neurologist specializing in sleep disorders and neuro-diagnostics.'
    },
    {
        name: 'James Wilson',
        email: 'james.wilson@example.com',
        specialization: 'Pediatrics',
        experience: 10,
        fee: 120,
        avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop',
        bio: 'Compassionate pediatrician committed to providing the best care for children.'
    },
    {
        name: 'David Miller',
        email: 'david.miller@example.com',
        specialization: 'Psychiatry',
        experience: 20,
        fee: 250,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop',
        bio: 'Expert psychiatrist specializing in mood disorders and psychotherapy.'
    },
    {
        name: 'John Doe',
        email: 'john.doe@example.com',
        specialization: 'General Practice',
        experience: 5,
        fee: 80,
        avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop',
        bio: 'Experienced general practitioner providing comprehensive family healthcare.'
    }
];

const seedData = async () => {
    try {
        console.log('Connecting to database...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clean up existing data for these emails
        const emails = doctorsData.map(d => d.email);
        await User.deleteMany({ email: { $in: emails } });

        console.log('Seeding doctors...');

        for (const data of doctorsData) {
            const user = await User.create({
                name: data.name,
                email: data.email,
                password: 'password123', // Default password
                role: 'doctor',
                avatar: data.avatar,
                isVerified: true
            });

            await DoctorProfile.create({
                userId: user._id,
                specialization: data.specialization,
                licenseNumber: `LIC-${Math.floor(Math.random() * 1000000)}`,
                yearsOfExperience: data.experience,
                consultationFee: data.fee,
                biodata: data.bio,
                isVerified: true
            });

            console.log(`✓ Seeded: Dr. ${data.name}`);
        }

        console.log('Data seeding completed successfully');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
