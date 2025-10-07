import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export type Profile = {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  date_of_birth?: string;
  blood_group?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  avatar_url?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  created_at: string;
  updated_at: string;
};

export type BloodRequest = {
  id: string;
  requester_id: string;
  patient_name: string;
  blood_group: string;
  units_needed: number;
  urgency_level: 'critical' | 'urgent' | 'normal';
  hospital_name: string;
  hospital_address: string;
  hospital_contact: string;
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
  required_by: string;
  additional_notes?: string;
  status: 'active' | 'fulfilled' | 'cancelled' | 'expired';
  created_at: string;
  updated_at: string;
};

export type BloodDonor = {
  id: string;
  user_id: string;
  blood_group: string;
  last_donation_date?: string;
  next_eligible_date?: string;
  total_donations: number;
  weight_kg?: number;
  height_cm?: number;
  is_available: boolean;
  city?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
};

export type MedicalDocument = {
  id: string;
  user_id: string;
  document_name: string;
  document_type: 'prescription' | 'lab_report' | 'scan' | 'discharge_summary' | 'vaccination' | 'insurance' | 'other';
  document_url: string;
  file_size?: number;
  file_type?: string;
  doctor_name?: string;
  hospital_name?: string;
  document_date?: string;
  description?: string;
  tags?: string[];
  is_shared: boolean;
  qr_code_id?: string;
  created_at: string;
  updated_at: string;
};

export type Appointment = {
  id: string;
  user_id: string;
  doctor_name: string;
  doctor_specialty?: string;
  hospital_name: string;
  appointment_date: string;
  appointment_type?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled' | 'missed';
  location?: string;
  contact?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
};

export type OrganPledge = {
  id: string;
  user_id: string;
  pledge_number: string;
  organs_pledged: string[];
  notto_registered: boolean;
  notto_registration_number?: string;
  consent_given: boolean;
  witness_name?: string;
  witness_contact?: string;
  status: 'active' | 'withdrawn' | 'fulfilled';
  pledged_at: string;
  created_at: string;
  updated_at: string;
};

