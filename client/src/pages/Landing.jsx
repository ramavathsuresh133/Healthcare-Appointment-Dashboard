import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Heart, Shield, Clock, Users, TrendingUp } from 'lucide-react';
import Button from '../components/Button';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Clock size={32} />,
      title: 'Easy Scheduling',
      description: 'Book appointments in seconds with real-time availability',
    },
    {
      icon: <Heart size={32} />,
      title: 'Quality Care',
      description: 'Connect with verified healthcare professionals',
    },
    {
      icon: <Shield size={32} />,
      title: 'Secure & Private',
      description: 'Your health data is encrypted and protected',
    },
    {
      icon: <Users size={32} />,
      title: 'Expert Doctors',
      description: 'Access to specialists in various fields',
    },
    {
      icon: <TrendingUp size={32} />,
      title: 'Health Tracking',
      description: 'Monitor your health journey with detailed records',
    },
    {
      icon: <Stethoscope size={32} />,
      title: '24/7 Support',
      description: 'Get help anytime you need it',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl text-dark">HealthCare</span>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button onClick={() => navigate('/register')}>Sign Up</Button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-dark mb-6">
            Your Health, Our Priority
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Schedule appointments with top-rated doctors, get prescriptions, and manage your health all in one place.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={() => navigate('/register')}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-light py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-dark mb-12">
            Why Choose Us?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition-shadow text-center"
              >
                <div className="text-primary mb-4 flex justify-center">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg text-dark mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 HealthCare Dashboard. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
