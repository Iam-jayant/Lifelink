'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, BookOpen, FileCheck, TrendingUp, Award, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import Link from 'next/link';

export default function OrganDonationPage() {
  const { profile } = useStore();
  const [pledge, setPledge] = useState<any>(null);
  const [stats, setStats] = useState({
    totalPledges: 0,
    livesImpacted: 0,
  });
  const [educationalContent, setEducationalContent] = useState<any[]>([]);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;

    // Fetch user's pledge
    const { data: pledgeData } = await supabase
      .from('organ_pledges')
      .select('*')
      .eq('user_id', profile.id)
      .eq('status', 'active')
      .single();

    if (pledgeData) {
      setPledge(pledgeData);
    }

    // Fetch educational content
    const { data: content } = await supabase
      .from('educational_content')
      .select('*')
      .eq('category', 'organ')
      .order('is_featured', { ascending: false })
      .limit(6);

    if (content) {
      setEducationalContent(content);
    }

    // Mock stats - in production, these would be real aggregated data
    setStats({
      totalPledges: 5234,
      livesImpacted: 15702,
    });
  };

  const organTypes = [
    { name: 'Heart', icon: '❤️' },
    { name: 'Liver', icon: '🫁' },
    { name: 'Kidney', icon: '🫘' },
    { name: 'Lungs', icon: '🫁' },
    { name: 'Pancreas', icon: '🩸' },
    { name: 'Corneas', icon: '👁️' },
    { name: 'Skin', icon: '🤲' },
    { name: 'Bones', icon: '🦴' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-medical-blue to-blue-600 text-white rounded-2xl p-8 shadow-xl"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
            <Heart className="w-8 h-8 animate-heartbeat" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Organ Donation</h1>
            <p className="text-xl opacity-90">Be a hero, pledge to save lives</p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
              <Users className="w-8 h-8 text-medical-blue" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.totalPledges.toLocaleString()}</h3>
              <p className="text-gray-600">Total Pledges</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
              <Award className="w-8 h-8 text-medical-green" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.livesImpacted.toLocaleString()}</h3>
              <p className="text-gray-600">Lives Impacted</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* User's Pledge Status */}
      {pledge ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-medical-green rounded-full flex items-center justify-center text-white">
                  <FileCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Your Pledge is Active!</h3>
                  <p className="text-gray-600">Pledge Number: {pledge.pledge_number}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-gray-700">
                  <span className="font-semibold">Organs Pledged:</span>{' '}
                  {pledge.organs_pledged.join(', ')}
                </p>
                {pledge.notto_registered && (
                  <p className="text-gray-700">
                    <span className="font-semibold">NOTTO Registration:</span>{' '}
                    {pledge.notto_registration_number || 'Pending'}
                  </p>
                )}
                <p className="text-sm text-gray-600">
                  Pledged on: {new Date(pledge.pledged_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Link
              href="/organ/pledge"
              className="btn-secondary"
            >
              View Details
            </Link>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200"
        >
          <div className="text-center py-8">
            <Heart className="w-16 h-16 text-medical-blue mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Make a Life-Saving Pledge
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              One organ donor can save up to 8 lives and enhance the lives of 50 more people. 
              Take the pledge today and become a hero.
            </p>
            <Link href="/organ/pledge" className="btn-primary">
              Register Your Pledge
            </Link>
          </div>
        </motion.div>
      )}

      {/* Organs You Can Donate */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Organs & Tissues You Can Donate</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {organTypes.map((organ, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className="p-4 bg-gray-50 rounded-xl text-center hover:bg-gray-100 transition-colors"
            >
              <div className="text-4xl mb-2">{organ.icon}</div>
              <p className="font-semibold text-gray-800">{organ.name}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Educational Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <BookOpen className="text-medical-blue" />
            Learn More
          </h2>
          <Link href="/organ/education" className="text-medical-blue font-semibold hover:underline">
            View All Articles
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {educationalContent.map((content) => (
            <motion.div
              key={content.id}
              whileHover={{ y: -5 }}
              className="p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all cursor-pointer"
            >
              {content.is_featured && (
                <span className="badge badge-blue mb-3">Featured</span>
              )}
              <h3 className="font-bold text-gray-800 mb-2">{content.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-3">{content.description}</p>
              <div className="mt-4 text-medical-blue text-sm font-semibold flex items-center gap-2">
                Read More <span>→</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* NOTTO Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200"
      >
        <div className="flex items-start gap-6">
          <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center text-white flex-shrink-0">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              National Organ & Tissue Transplant Organisation (NOTTO)
            </h3>
            <p className="text-gray-700 mb-4">
              NOTTO is the apex organization for coordination and networking for procurement and 
              distribution of organs and tissues in India. When you pledge with LifeLink, we can 
              help you register with NOTTO for official recognition.
            </p>
            <a
              href="https://notto.mohfw.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 font-semibold hover:underline"
            >
              Learn more about NOTTO →
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

