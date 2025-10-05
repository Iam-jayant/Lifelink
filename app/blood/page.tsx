'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, MapPin, Clock, AlertCircle, Users, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import Link from 'next/link';
import { getUrgencyColor, formatDate } from '@/lib/utils';

export default function BloodNetworkPage() {
  const { profile } = useStore();
  const [donorProfile, setDonorProfile] = useState<any>(null);
  const [activeRequests, setActiveRequests] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalDonors: 0,
    activeRequests: 0,
    urgentCases: 0,
  });

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;

    // Fetch donor profile
    const { data: donor } = await supabase
      .from('blood_donors')
      .select('*')
      .eq('user_id', profile.id)
      .single();

    if (donor) {
      setDonorProfile(donor);
    }

    // Fetch active requests
    const { data: requests } = await supabase
      .from('blood_requests')
      .select('*')
      .eq('status', 'active')
      .order('urgency_level', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(10);

    if (requests) {
      setActiveRequests(requests);
      setStats((prev) => ({
        ...prev,
        activeRequests: requests.length,
        urgentCases: requests.filter((r) => r.urgency_level === 'critical').length,
      }));
    }

    // Mock total donors stat
    setStats((prev) => ({ ...prev, totalDonors: 12458 }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-medical-red to-red-600 text-white rounded-2xl p-8 shadow-xl"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
            <Droplet className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Blood Donation Network</h1>
            <p className="text-xl opacity-90">Real-time matching & geo-based donor search</p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="w-7 h-7 text-medical-blue" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.totalDonors.toLocaleString()}</h3>
              <p className="text-gray-600">Active Donors</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.activeRequests}</h3>
              <p className="text-gray-600">Active Requests</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-medical-red" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.urgentCases}</h3>
              <p className="text-gray-600">Critical Cases</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        {donorProfile ? (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-medical-green rounded-full flex items-center justify-center text-white font-bold text-xl">
                {donorProfile.blood_group}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">You're a Registered Donor!</h3>
                <p className="text-gray-600">Blood Group: {donorProfile.blood_group}</p>
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Total Donations:</span> {donorProfile.total_donations}
              </p>
              {donorProfile.last_donation_date && (
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Last Donation:</span>{' '}
                  {formatDate(donorProfile.last_donation_date)}
                </p>
              )}
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Status:</span>{' '}
                {donorProfile.is_available ? (
                  <span className="text-green-600 font-semibold">Available</span>
                ) : (
                  <span className="text-orange-600 font-semibold">Not Available</span>
                )}
              </p>
            </div>
            <Link href="/blood/donor/profile" className="btn-success w-full text-center">
              Manage Donor Profile
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200"
          >
            <Droplet className="w-12 h-12 text-medical-blue mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Become a Blood Donor</h3>
            <p className="text-gray-600 mb-6">
              Register as a donor and help save lives in your community. One donation can save up to 3 lives!
            </p>
            <Link href="/blood/donor/register" className="btn-primary w-full text-center">
              Register as Donor
            </Link>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200"
        >
          <AlertCircle className="w-12 h-12 text-medical-red mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Need Blood Urgently?</h3>
          <p className="text-gray-600 mb-6">
            Create a blood request and we'll notify compatible donors in your area immediately.
          </p>
          <Link href="/blood/request" className="btn-danger w-full text-center">
            Create Blood Request
          </Link>
        </motion.div>
      </div>

      {/* Find Donors */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <MapPin className="text-medical-blue" />
            Find Donors Near You
          </h2>
        </div>
        <div className="grid md:grid-cols-4 gap-4">
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bloodGroup) => (
            <Link
              key={bloodGroup}
              href={`/blood/donors?blood_group=${bloodGroup}`}
              className="p-6 bg-gradient-to-br from-red-50 to-pink-50 rounded-xl border-2 border-red-200 hover:border-medical-red transition-all text-center group"
            >
              <div className="text-3xl font-bold text-medical-red mb-2 group-hover:scale-110 transition-transform">
                {bloodGroup}
              </div>
              <div className="text-sm text-gray-600">Find Donors</div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Active Blood Requests */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Clock className="text-medical-red" />
            Active Blood Requests
          </h2>
          <Link href="/blood/requests" className="text-medical-blue font-semibold hover:underline">
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {activeRequests.length > 0 ? (
            activeRequests.map((request) => (
              <motion.div
                key={request.id}
                whileHover={{ x: 5 }}
                className={`p-5 rounded-xl border-2 transition-all ${getUrgencyColor(
                  request.urgency_level
                )}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-medical-red rounded-full flex items-center justify-center text-white font-bold">
                        {request.blood_group}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">{request.patient_name}</h3>
                        <p className="text-sm text-gray-600">{request.hospital_name}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {request.city}
                      </span>
                      <span className={`badge ${
                        request.urgency_level === 'critical' ? 'badge-red' :
                        request.urgency_level === 'urgent' ? 'badge-yellow' : 'badge-blue'
                      }`}>
                        {request.urgency_level.toUpperCase()}
                      </span>
                      <span>{request.units_needed} units needed</span>
                      <span>Required by: {formatDate(request.required_by)}</span>
                    </div>
                  </div>
                  <Link
                    href={`/blood/request/${request.id}`}
                    className="btn-primary whitespace-nowrap"
                  >
                    Respond
                  </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No active blood requests at the moment</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

