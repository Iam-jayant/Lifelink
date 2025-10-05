'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileHeart, Upload, Calendar, FileText, Share2, Shield } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import Link from 'next/link';
import { formatDate, formatFileSize } from '@/lib/utils';

export default function HealthVaultPage() {
  const { profile } = useStore();
  const [documents, setDocuments] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalDocuments: 0,
    upcomingAppointments: 0,
    sharedDocuments: 0,
  });

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;

    // Fetch documents
    const { data: docs } = await supabase
      .from('medical_documents')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(6);

    if (docs) {
      setDocuments(docs);
      setStats((prev) => ({
        ...prev,
        totalDocuments: docs.length,
        sharedDocuments: docs.filter((d) => d.is_shared).length,
      }));
    }

    // Fetch appointments
    const { data: appts } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', profile.id)
      .eq('status', 'scheduled')
      .gte('appointment_date', new Date().toISOString())
      .order('appointment_date', { ascending: true })
      .limit(5);

    if (appts) {
      setAppointments(appts);
      setStats((prev) => ({
        ...prev,
        upcomingAppointments: appts.length,
      }));
    }
  };

  const documentTypeIcons: Record<string, string> = {
    prescription: '💊',
    lab_report: '🧪',
    scan: '📊',
    discharge_summary: '📋',
    vaccination: '💉',
    insurance: '🛡️',
    other: '📄',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-medical-green to-green-600 text-white rounded-2xl p-8 shadow-xl"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
            <FileHeart className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Health Records Vault</h1>
            <p className="text-xl opacity-90">Secure storage & instant sharing</p>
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
              <FileText className="w-7 h-7 text-medical-blue" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.totalDocuments}</h3>
              <p className="text-gray-600">Total Documents</p>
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
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-7 h-7 text-medical-green" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.upcomingAppointments}</h3>
              <p className="text-gray-600">Appointments</p>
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
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
              <Share2 className="w-7 h-7 text-purple-600" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">{stats.sharedDocuments}</h3>
              <p className="text-gray-600">Shared Docs</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
        >
          <Link
            href="/vault/upload"
            className="card bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 h-full flex flex-col items-center justify-center text-center p-8 hover:border-medical-blue transition-all"
          >
            <div className="w-16 h-16 bg-medical-blue rounded-2xl flex items-center justify-center mb-4">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Upload Document</h3>
            <p className="text-gray-600">Add medical records securely</p>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
        >
          <Link
            href="/vault/appointments/new"
            className="card bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 h-full flex flex-col items-center justify-center text-center p-8 hover:border-medical-green transition-all"
          >
            <div className="w-16 h-16 bg-medical-green rounded-2xl flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Book Appointment</h3>
            <p className="text-gray-600">Schedule with your doctor</p>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.02 }}
        >
          <Link
            href="/vault/share"
            className="card bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 h-full flex flex-col items-center justify-center text-center p-8 hover:border-purple-600 transition-all"
          >
            <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mb-4">
              <Share2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Share via QR</h3>
            <p className="text-gray-600">Instant sharing with doctors</p>
          </Link>
        </motion.div>
      </div>

      {/* Recent Documents */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <FileText className="text-medical-blue" />
            Recent Documents
          </h2>
          <Link href="/vault/documents" className="text-medical-blue font-semibold hover:underline">
            View All
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.length > 0 ? (
            documents.map((doc) => (
              <motion.div
                key={doc.id}
                whileHover={{ y: -5 }}
                className="p-5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all border-2 border-transparent hover:border-medical-blue cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-4xl">{documentTypeIcons[doc.document_type] || '📄'}</div>
                  {doc.is_shared && (
                    <span className="badge badge-green">
                      <Share2 className="w-3 h-3 mr-1" />
                      Shared
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-gray-800 mb-1 truncate">{doc.document_name}</h3>
                <p className="text-sm text-gray-600 capitalize mb-2">
                  {doc.document_type.replace('_', ' ')}
                </p>
                {doc.file_size && (
                  <p className="text-xs text-gray-500">{formatFileSize(doc.file_size)}</p>
                )}
                <p className="text-xs text-gray-500">{formatDate(doc.created_at)}</p>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No documents uploaded yet</p>
              <Link href="/vault/upload" className="btn-primary">
                Upload Your First Document
              </Link>
            </div>
          )}
        </div>
      </motion.div>

      {/* Upcoming Appointments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Calendar className="text-medical-green" />
            Upcoming Appointments
          </h2>
          <Link href="/vault/appointments" className="text-medical-blue font-semibold hover:underline">
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {appointments.length > 0 ? (
            appointments.map((appointment) => (
              <motion.div
                key={appointment.id}
                whileHover={{ x: 5 }}
                className="p-5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all border-l-4 border-medical-green"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 mb-1">Dr. {appointment.doctor_name}</h3>
                    {appointment.doctor_specialty && (
                      <p className="text-sm text-gray-600 mb-1">{appointment.doctor_specialty}</p>
                    )}
                    <p className="text-sm text-gray-600">{appointment.hospital_name}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(appointment.appointment_date)}
                      </span>
                    </div>
                  </div>
                  <span className="badge badge-green">{appointment.appointment_type || 'Consultation'}</span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No upcoming appointments</p>
              <Link href="/vault/appointments/new" className="btn-success">
                Schedule Appointment
              </Link>
            </div>
          )}
        </div>
      </motion.div>

      {/* Security Note */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="card bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200"
      >
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Your Data is Secure</h3>
            <p className="text-gray-700">
              All documents are encrypted and stored securely. Only you control who can access your medical records. 
              QR code sharing is temporary and time-limited for maximum security.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

