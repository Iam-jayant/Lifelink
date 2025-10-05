'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplet, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { getCurrentLocation } from '@/lib/utils';

export default function DonorRegisterPage() {
  const router = useRouter();
  const { profile } = useStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bloodGroup: profile?.blood_group || '',
    weight: '',
    height: '',
    lastDonation: '',
    city: profile?.city || '',
    state: profile?.state || '',
    medicalConditions: '',
    medications: '',
  });
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    checkExistingDonor();
    getLocation();
  }, [profile]);

  const checkExistingDonor = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('blood_donors')
      .select('*')
      .eq('user_id', profile.id)
      .single();

    if (data) {
      alert('You are already registered as a donor!');
      router.push('/blood/donor/profile');
    }
  };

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
      const medicalConditionsArray = formData.medicalConditions
        .split(',')
        .map((c) => c.trim())
        .filter((c) => c);
      const medicationsArray = formData.medications
        .split(',')
        .map((m) => m.trim())
        .filter((m) => m);

      const { error } = await supabase.from('blood_donors').insert([
        {
          user_id: profile!.id,
          blood_group: formData.bloodGroup,
          weight_kg: parseFloat(formData.weight) || null,
          height_cm: parseFloat(formData.height) || null,
          last_donation_date: formData.lastDonation || null,
          city: formData.city,
          state: formData.state,
          latitude: location?.latitude || null,
          longitude: location?.longitude || null,
          medical_conditions: medicalConditionsArray,
          medications: medicationsArray,
          is_available: true,
          verified: false,
          total_donations: formData.lastDonation ? 1 : 0,
        },
      ]);

      if (error) throw error;

      // Update profile blood group if not set
      if (!profile?.blood_group) {
        await supabase
          .from('profiles')
          .update({ blood_group: formData.bloodGroup })
          .eq('id', profile!.id);
      }

      alert('Successfully registered as a blood donor!');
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
          <Droplet className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Register as Blood Donor</h1>
        <p className="text-xl text-gray-600">Join thousands of life-savers in your community</p>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Blood Group */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Blood Group *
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

          {/* Physical Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="input-field"
                placeholder="50"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Minimum 50 kg required</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Height (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                className="input-field"
                placeholder="170"
              />
            </div>
          </div>

          {/* Last Donation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Donation Date (if any)
            </label>
            <input
              type="date"
              value={formData.lastDonation}
              onChange={(e) => setFormData({ ...formData, lastDonation: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              className="input-field"
            />
            <p className="text-xs text-gray-500 mt-1">
              You can donate again after 90 days from last donation
            </p>
          </div>

          {/* Location */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State *
              </label>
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
                <span className="text-sm font-medium">Location detected for donor search</span>
              </div>
            </div>
          )}

          {/* Medical Information */}
          <div className="space-y-4 p-6 bg-blue-50 rounded-xl border-2 border-blue-200">
            <h3 className="font-bold text-gray-800 mb-3">Medical Information</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medical Conditions (if any)
              </label>
              <input
                type="text"
                value={formData.medicalConditions}
                onChange={(e) => setFormData({ ...formData, medicalConditions: e.target.value })}
                className="input-field"
                placeholder="Diabetes, Hypertension (comma-separated)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Medications (if any)
              </label>
              <input
                type="text"
                value={formData.medications}
                onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                className="input-field"
                placeholder="Aspirin, Metformin (comma-separated)"
              />
            </div>
            <p className="text-xs text-gray-600">
              This information helps us ensure safe blood donation. It will be kept confidential.
            </p>
          </div>

          {/* Eligibility Info */}
          <div className="p-6 bg-yellow-50 rounded-xl border-2 border-yellow-200">
            <h3 className="font-bold text-gray-800 mb-2">Eligibility Criteria:</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Age: 18-65 years</li>
              <li>• Weight: Minimum 50 kg</li>
              <li>• Hemoglobin: Minimum 12.5 g/dL</li>
              <li>• Must be in good health</li>
              <li>• 90 days gap between donations</li>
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
                  Registering...
                </span>
              ) : (
                'Register as Donor'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

