'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { getCurrentLocation } from '@/lib/utils';

export default function BloodRequestPage() {
  const router = useRouter();
  const { profile } = useStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: '',
    unitsNeeded: '1',
    urgencyLevel: 'normal' as 'critical' | 'urgent' | 'normal',
    hospitalName: '',
    hospitalAddress: '',
    hospitalContact: '',
    city: profile?.city || '',
    state: profile?.state || '',
    requiredBy: '',
    additionalNotes: '',
  });
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    const loc = await getCurrentLocation();
    if (loc) {
      setLocation(loc);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('blood_requests').insert([
        {
          requester_id: profile!.id,
          patient_name: formData.patientName,
          blood_group: formData.bloodGroup,
          units_needed: parseInt(formData.unitsNeeded),
          urgency_level: formData.urgencyLevel,
          hospital_name: formData.hospitalName,
          hospital_address: formData.hospitalAddress,
          hospital_contact: formData.hospitalContact,
          city: formData.city,
          state: formData.state,
          latitude: location?.latitude || null,
          longitude: location?.longitude || null,
          required_by: formData.requiredBy,
          additional_notes: formData.additionalNotes || null,
          status: 'active',
        },
      ]);

      if (error) throw error;

      alert('Blood request created successfully! We will notify compatible donors.');
      router.push('/blood');
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 bg-gradient-to-r from-medical-red to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-10 h-10 text-white animate-pulse" />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Create Blood Request</h1>
        <p className="text-xl text-gray-600">We'll notify compatible donors immediately</p>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Patient Information</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient Name *
              </label>
              <input
                type="text"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                className="input-field"
                placeholder="Full name"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blood Group Required *
                </label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select Blood Group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Units Needed *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.unitsNeeded}
                  onChange={(e) => setFormData({ ...formData, unitsNeeded: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Urgency Level *
                </label>
                <select
                  value={formData.urgencyLevel}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      urgencyLevel: e.target.value as 'critical' | 'urgent' | 'normal',
                    })
                  }
                  className="input-field"
                  required
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Required By *
                </label>
                <input
                  type="date"
                  value={formData.requiredBy}
                  onChange={(e) => setFormData({ ...formData, requiredBy: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="input-field"
                  required
                />
              </div>
            </div>
          </div>

          {/* Hospital Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Hospital Information</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hospital Name *
              </label>
              <input
                type="text"
                value={formData.hospitalName}
                onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                className="input-field"
                placeholder="Hospital name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hospital Address *
              </label>
              <textarea
                value={formData.hospitalAddress}
                onChange={(e) => setFormData({ ...formData, hospitalAddress: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Complete hospital address"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hospital Contact Number *
              </label>
              <input
                type="tel"
                value={formData.hospitalContact}
                onChange={(e) => setFormData({ ...formData, hospitalContact: e.target.value })}
                className="input-field"
                placeholder="+91 98765 43210"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="input-field"
                  placeholder="Mumbai"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="input-field"
                  placeholder="Maharashtra"
                  required
                />
              </div>
            </div>

            {location && (
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 text-medical-green">
                  <MapPin className="w-5 h-5" />
                  <span className="text-sm font-medium">Location detected for nearby donor search</span>
                </div>
              </div>
            )}
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              value={formData.additionalNotes}
              onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
              className="input-field"
              rows={4}
              placeholder="Any additional information that might help donors..."
            />
          </div>

          {/* Important Note */}
          <div className="p-6 bg-red-50 rounded-xl border-2 border-red-200">
            <h3 className="font-bold text-red-800 mb-2 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Important:
            </h3>
            <ul className="text-sm text-red-700 space-y-1">
              <li>• Ensure all information is accurate</li>
              <li>• Donors will be notified based on blood group compatibility and location</li>
              <li>• Hospital contact should be reachable 24/7</li>
              <li>• Request will remain active until marked as fulfilled</li>
            </ul>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-danger flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating Request...
                </span>
              ) : (
                'Create Request'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

