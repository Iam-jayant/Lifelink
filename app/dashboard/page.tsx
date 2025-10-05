'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Droplet, FileHeart, Bell, TrendingUp, Users, Calendar, Activity } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const { profile } = useStore();
  const [stats, setStats] = useState({
    totalRequests: 0,
    urgentRequests: 0,
    myDonations: 0,
    upcomingAppointments: 0,
  });
  const [recentRequests, setRecentRequests] = useState<any[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);

  useEffect(() => {
    if (profile) {
      fetchDashboardData();
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    if (!profile) return;

    // Fetch blood requests
    const { data: requests } = await supabase
      .from('blood_requests')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(5);

    if (requests) {
      setRecentRequests(requests);
      setStats((prev) => ({
        ...prev,
        totalRequests: requests.length,
        urgentRequests: requests.filter((r) => r.urgency_level === 'critical').length,
      }));
    }

    // Fetch user's donations
    const { data: donorProfile } = await supabase
      .from('blood_donors')
      .select('total_donations')
      .eq('user_id', profile.id)
      .single();

    if (donorProfile) {
      setStats((prev) => ({
        ...prev,
        myDonations: donorProfile.total_donations,
      }));
    }

    // Fetch upcoming appointments
    const { data: appointments } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', profile.id)
      .eq('status', 'scheduled')
      .gte('appointment_date', new Date().toISOString())
      .order('appointment_date', { ascending: true })
      .limit(3);

    if (appointments) {
      setUpcomingAppointments(appointments);
      setStats((prev) => ({
        ...prev,
        upcomingAppointments: appointments.length,
      }));
    }
  };

  const modules = [
    {
      title: 'Organ Donation',
      description: 'Pledge to save lives',
      icon: <Heart className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-700',
      link: '/organ',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Blood Network',
      description: 'Find donors & requests',
      icon: <Droplet className="w-8 h-8" />,
      color: 'from-red-500 to-red-700',
      link: '/blood',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
    },
    {
      title: 'Health Vault',
      description: 'Manage your records',
      icon: <FileHeart className="w-8 h-8" />,
      color: 'from-green-500 to-green-700',
      link: '/vault',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
  ];

  const statCards = [
    {
      label: 'Active Requests',
      value: stats.totalRequests,
      icon: <TrendingUp />,
      color: 'bg-blue-500',
    },
    {
      label: 'Urgent Cases',
      value: stats.urgentRequests,
      icon: <Bell />,
      color: 'bg-red-500',
    },
    {
      label: 'My Donations',
      value: stats.myDonations,
      icon: <Droplet />,
      color: 'bg-green-500',
    },
    {
      label: 'Appointments',
      value: stats.upcomingAppointments,
      icon: <Calendar />,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-medical-blue to-blue-600 text-white rounded-2xl p-8 shadow-xl"
      >
        <h1 className="text-4xl font-bold mb-2">
          Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}!
        </h1>
        <p className="text-xl opacity-90">
          Thank you for being part of the LifeLink community
        </p>
        {profile?.blood_group && (
          <div className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
            <Droplet className="w-5 h-5" />
            <span className="font-semibold">Blood Group: {profile.blood_group}</span>
          </div>
        )}
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center text-white`}>
                {stat.icon}
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</h3>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Module Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {modules.map((module, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            whileHover={{ y: -5 }}
            className="group"
          >
            <Link href={module.link} className="block">
              <div className="card h-full">
                <div className={`${module.bgColor} w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${module.textColor} group-hover:scale-110 transition-transform`}>
                  {module.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{module.title}</h3>
                <p className="text-gray-600">{module.description}</p>
                <div className="mt-4 text-medical-blue font-semibold flex items-center gap-2 group-hover:gap-3 transition-all">
                  Explore <span>→</span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Blood Requests */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Recent Requests</h2>
            <Link href="/blood" className="text-medical-blue font-semibold hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {recentRequests.length > 0 ? (
              recentRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-12 h-12 bg-medical-red rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                    {request.blood_group}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-800 truncate">{request.patient_name}</h4>
                    <p className="text-sm text-gray-600">{request.hospital_name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`badge ${
                        request.urgency_level === 'critical' ? 'badge-red' : 
                        request.urgency_level === 'urgent' ? 'badge-yellow' : 'badge-blue'
                      }`}>
                        {request.urgency_level}
                      </span>
                      <span className="text-xs text-gray-500">{request.units_needed} units</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent requests</p>
            )}
          </div>
        </motion.div>

        {/* Upcoming Appointments */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Upcoming Appointments</h2>
            <Link href="/vault/appointments" className="text-medical-blue font-semibold hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-12 h-12 bg-medical-green rounded-full flex items-center justify-center text-white flex-shrink-0">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-800">Dr. {appointment.doctor_name}</h4>
                    <p className="text-sm text-gray-600">{appointment.hospital_name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(appointment.appointment_date)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No upcoming appointments</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

