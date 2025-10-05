'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { Heart, Droplet, FileHeart, ArrowRight, Shield, Users, Clock } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push('/dashboard');
      }
    });
  }, [router]);

  const features = [
    {
      icon: <Heart className="w-12 h-12 text-medical-blue" />,
      title: "Organ Donation",
      description: "Register your pledge to save lives. Connect with NOTTO registry.",
      color: "bg-blue-50"
    },
    {
      icon: <Droplet className="w-12 h-12 text-medical-red" />,
      title: "Blood Network",
      description: "Real-time matching with urgent requests. Find donors near you.",
      color: "bg-red-50"
    },
    {
      icon: <FileHeart className="w-12 h-12 text-medical-green" />,
      title: "Health Vault",
      description: "Secure document storage with QR sharing for doctors.",
      color: "bg-green-50"
    }
  ];

  const stats = [
    { icon: <Users />, number: "50K+", label: "Active Users" },
    { icon: <Droplet />, number: "10K+", label: "Lives Saved" },
    { icon: <Heart />, number: "5K+", label: "Organ Pledges" },
    { icon: <Clock />, number: "24/7", label: "Support" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 medical-gradient opacity-50"></div>
        
        <div className="container mx-auto px-6 py-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-5xl mx-auto"
          >
            {/* Logo */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <div className="inline-block bg-white rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 bg-medical-blue rounded-full animate-pulse opacity-30"></div>
                    <div className="absolute inset-2 bg-medical-blue rounded-full flex items-center justify-center">
                      <Heart className="w-8 h-8 text-white animate-heartbeat" />
                    </div>
                  </div>
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 bg-medical-red rounded-full animate-pulse opacity-30"></div>
                    <div className="absolute inset-2 bg-medical-red rounded-full flex items-center justify-center">
                      <Droplet className="w-8 h-8 text-white animate-heartbeat" />
                    </div>
                  </div>
                </div>
                <h1 className="text-6xl font-bold text-medical-blue mb-2">
                  LifeLink
                </h1>
                <p className="text-2xl text-medical-green font-semibold">
                  Connecting Lives, Saving Futures
                </p>
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-xl text-gray-700 mb-12 max-w-3xl mx-auto"
            >
              A comprehensive healthcare platform bringing together organ donation awareness, 
              real-time blood donation network, and secure health records management.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="flex gap-6 justify-center flex-wrap"
            >
              <button
                onClick={() => router.push('/auth/signup')}
                className="btn-primary text-lg px-10 py-4 flex items-center gap-3 group"
              >
                Get Started
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => router.push('/auth/login')}
                className="btn-secondary text-lg px-10 py-4"
              >
                Sign In
              </button>
            </motion.div>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-5xl mx-auto"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05 }}
                className="card text-center"
              >
                <div className="flex justify-center mb-3 text-medical-blue">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-gray-800 mb-1">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Three Powerful Modules
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need for modern healthcare management
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ y: -10 }}
                className="card-hover"
              >
                <div className={`${feature.color} w-20 h-20 rounded-2xl flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-20 medical-gradient">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl p-12"
          >
            <div className="text-center mb-10">
              <Shield className="w-16 h-16 text-medical-blue mx-auto mb-4" />
              <h2 className="text-4xl font-bold text-gray-800 mb-4">
                AI-Powered & Voice Enabled
              </h2>
              <p className="text-xl text-gray-600">
                Next-generation healthcare technology at your fingertips
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-medical-blue">🤖</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">AI Chatbot</h3>
                    <p className="text-gray-600 text-sm">24/7 health assistance powered by Gemini AI</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-medical-red">🎤</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">Voice Commands</h3>
                    <p className="text-gray-600 text-sm">Find donors with simple voice commands</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-medical-green">🌐</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">Multilingual Support</h3>
                    <p className="text-gray-600 text-sm">Hindi TTS for enhanced accessibility</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-600">📱</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">QR Sharing</h3>
                    <p className="text-gray-600 text-sm">Instantly share medical records with doctors</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-medical-blue text-white">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="container mx-auto px-6 text-center"
        >
          <h2 className="text-4xl font-bold mb-6">
            Join the LifeLink Community Today
          </h2>
          <p className="text-xl mb-10 opacity-90 max-w-2xl mx-auto">
            Be part of a movement that saves lives. Whether you're a donor, recipient, 
            or just want to help, your participation matters.
          </p>
          <button
            onClick={() => router.push('/auth/signup')}
            className="bg-white text-medical-blue px-10 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
          >
            Create Free Account
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Heart className="w-6 h-6 text-medical-red" />
            <span className="text-xl font-bold">LifeLink</span>
            <Droplet className="w-6 h-6 text-medical-blue" />
          </div>
          <p className="text-gray-400 mb-4">
            Connecting Lives, Saving Futures
          </p>
          <p className="text-sm text-gray-500">
            © 2025 LifeLink. All rights reserved. | Built for social impact.
          </p>
        </div>
      </footer>
    </div>
  );
}

