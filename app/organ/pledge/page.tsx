'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, FileCheck, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function PledgePage() {
  const router = useRouter();
  const { profile } = useStore();
  const [existingPledge, setExistingPledge] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    organs: [] as string[],
    nottoRegister: false,
    witnessName: '',
    witnessContact: '',
  });

  const availableOrgans = [
    'Heart',
    'Liver',
    'Kidney (Both)',
    'Lungs',
    'Pancreas',
    'Corneas',
    'Skin',
    'Bones',
    'Heart Valves',
    'Blood Vessels',
  ];

  useEffect(() => {
    if (profile) {
      checkExistingPledge();
    }
  }, [profile]);

  const checkExistingPledge = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('organ_pledges')
      .select('*')
      .eq('user_id', profile.id)
      .eq('status', 'active')
      .single();

    if (data) {
      setExistingPledge(data);
      setFormData({
        organs: data.organs_pledged,
        nottoRegister: data.notto_registered,
        witnessName: data.witness_name || '',
        witnessContact: data.witness_contact || '',
      });
    }
  };

  const toggleOrgan = (organ: string) => {
    setFormData((prev) => ({
      ...prev,
      organs: prev.organs.includes(organ)
        ? prev.organs.filter((o) => o !== organ)
        : [...prev.organs, organ],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.organs.length === 0) {
      alert('Please select at least one organ to pledge');
      return;
    }

    setLoading(true);

    try {
      if (existingPledge) {
        // Update existing pledge
        const { error } = await supabase
          .from('organ_pledges')
          .update({
            organs_pledged: formData.organs,
            notto_registered: formData.nottoRegister,
            witness_name: formData.witnessName || null,
            witness_contact: formData.witnessContact || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingPledge.id);

        if (error) throw error;
        alert('Pledge updated successfully!');
      } else {
        // Create new pledge
        const { error } = await supabase.from('organ_pledges').insert([
          {
            user_id: profile!.id,
            organs_pledged: formData.organs,
            notto_registered: formData.nottoRegister,
            witness_name: formData.witnessName || null,
            witness_contact: formData.witnessContact || null,
            consent_given: true,
            status: 'active',
          },
        ]);

        if (error) throw error;
        alert('Pledge created successfully!');
      }

      router.push('/organ');
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 bg-gradient-to-r from-medical-blue to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Heart className="w-10 h-10 text-white animate-heartbeat" />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          {existingPledge ? 'Update Your Pledge' : 'Register Your Organ Donation Pledge'}
        </h1>
        <p className="text-xl text-gray-600">
          One donor can save up to 8 lives
        </p>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Organ Selection */}
          <div>
            <label className="block text-lg font-bold text-gray-800 mb-4">
              Select Organs & Tissues to Pledge *
            </label>
            <div className="grid md:grid-cols-2 gap-3">
              {availableOrgans.map((organ) => (
                <motion.button
                  key={organ}
                  type="button"
                  onClick={() => toggleOrgan(organ)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    formData.organs.includes(organ)
                      ? 'border-medical-blue bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-800">{organ}</span>
                    {formData.organs.includes(organ) && (
                      <CheckCircle2 className="w-5 h-5 text-medical-blue" />
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* NOTTO Registration */}
          <div className="p-6 bg-purple-50 rounded-xl border-2 border-purple-200">
            <label className="flex items-start gap-4 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.nottoRegister}
                onChange={(e) =>
                  setFormData({ ...formData, nottoRegister: e.target.checked })
                }
                className="mt-1 w-5 h-5 text-medical-blue rounded"
              />
              <div>
                <span className="font-bold text-gray-800 block mb-1">
                  Register with NOTTO (Optional)
                </span>
                <p className="text-sm text-gray-600">
                  The National Organ & Tissue Transplant Organisation (NOTTO) is India's apex body 
                  for organ donation. We can help you register your pledge with them for official recognition.
                </p>
              </div>
            </label>
          </div>

          {/* Witness Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800">
              Witness Information (Optional but Recommended)
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Witness Name
                </label>
                <input
                  type="text"
                  value={formData.witnessName}
                  onChange={(e) =>
                    setFormData({ ...formData, witnessName: e.target.value })
                  }
                  className="input-field"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Witness Contact
                </label>
                <input
                  type="tel"
                  value={formData.witnessContact}
                  onChange={(e) =>
                    setFormData({ ...formData, witnessContact: e.target.value })
                  }
                  className="input-field"
                  placeholder="Phone number"
                />
              </div>
            </div>
          </div>

          {/* Consent */}
          <div className="p-6 bg-green-50 rounded-xl border-2 border-green-200">
            <div className="flex items-start gap-3">
              <FileCheck className="w-6 h-6 text-medical-green flex-shrink-0 mt-1" />
              <div className="text-sm text-gray-700">
                <p className="font-semibold mb-2">Consent Declaration:</p>
                <p>
                  I voluntarily pledge to donate my organs and/or tissues after my death. 
                  I understand that this pledge is not legally binding and can be withdrawn at any time. 
                  The final decision for organ donation will be made by my next of kin at the time of my death.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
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
              disabled={loading || formData.organs.length === 0}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {existingPledge ? 'Updating...' : 'Submitting...'}
                </span>
              ) : existingPledge ? (
                'Update Pledge'
              ) : (
                'Register Pledge'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

