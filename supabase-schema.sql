-- LifeLink Healthcare Platform - Complete Database Schema
-- Copy and paste this entire SQL into Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- =============================================
-- USER PROFILES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    date_of_birth DATE,
    blood_group TEXT CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    avatar_url TEXT,
    emergency_contact TEXT,
    emergency_phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- ORGAN DONATION MODULE
-- =============================================

-- Organ Pledge Table
CREATE TABLE IF NOT EXISTS public.organ_pledges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    pledge_number TEXT UNIQUE NOT NULL,
    organs_pledged TEXT[] NOT NULL, -- Array of organs: heart, liver, kidney, etc.
    notto_registered BOOLEAN DEFAULT FALSE,
    notto_registration_number TEXT,
    consent_given BOOLEAN DEFAULT TRUE,
    consent_document_url TEXT,
    witness_name TEXT,
    witness_contact TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'withdrawn', 'fulfilled')),
    pledged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Educational Content Table
CREATE TABLE IF NOT EXISTS public.educational_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT NOT NULL CHECK (category IN ('organ', 'blood', 'health')),
    title TEXT NOT NULL,
    description TEXT,
    content TEXT NOT NULL,
    video_url TEXT,
    image_url TEXT,
    author TEXT,
    views INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- BLOOD DONATION MODULE (PRIMARY FOCUS)
-- =============================================

-- Blood Donor Profiles
CREATE TABLE IF NOT EXISTS public.blood_donors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    last_donation_date DATE,
    next_eligible_date DATE,
    total_donations INTEGER DEFAULT 0,
    weight_kg DECIMAL(5,2),
    height_cm DECIMAL(5,2),
    medical_conditions TEXT[],
    medications TEXT[],
    is_available BOOLEAN DEFAULT TRUE,
    preferred_donation_centers TEXT[],
    notification_enabled BOOLEAN DEFAULT TRUE,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    city TEXT,
    state TEXT,
    verified BOOLEAN DEFAULT FALSE,
    verification_document_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Blood Requests (Urgent Requests System)
CREATE TABLE IF NOT EXISTS public.blood_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    patient_name TEXT NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    units_needed INTEGER NOT NULL CHECK (units_needed > 0),
    urgency_level TEXT NOT NULL CHECK (urgency_level IN ('critical', 'urgent', 'normal')),
    hospital_name TEXT NOT NULL,
    hospital_address TEXT NOT NULL,
    hospital_contact TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    required_by DATE NOT NULL,
    additional_notes TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'fulfilled', 'cancelled', 'expired')),
    fulfilled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Blood Donations (Tracking actual donations)
CREATE TABLE IF NOT EXISTS public.blood_donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID REFERENCES public.blood_donors(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.blood_requests(id) ON DELETE SET NULL,
    donation_date DATE NOT NULL,
    blood_group TEXT NOT NULL,
    units_donated DECIMAL(3,1) DEFAULT 1.0,
    donation_center TEXT NOT NULL,
    certificate_url TEXT,
    hemoglobin_level DECIMAL(4,2),
    blood_pressure TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Blood Request Responses (Matching System)
CREATE TABLE IF NOT EXISTS public.blood_request_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES public.blood_requests(id) ON DELETE CASCADE,
    donor_id UUID REFERENCES public.blood_donors(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed')),
    response_message TEXT,
    responded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(request_id, donor_id)
);

-- =============================================
-- HEALTH RECORDS VAULT MODULE
-- =============================================

-- Medical Documents
CREATE TABLE IF NOT EXISTS public.medical_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    document_name TEXT NOT NULL,
    document_type TEXT NOT NULL CHECK (document_type IN ('prescription', 'lab_report', 'scan', 'discharge_summary', 'vaccination', 'insurance', 'other')),
    document_url TEXT NOT NULL,
    file_size INTEGER,
    file_type TEXT,
    uploaded_by TEXT,
    doctor_name TEXT,
    hospital_name TEXT,
    document_date DATE,
    description TEXT,
    tags TEXT[],
    is_shared BOOLEAN DEFAULT FALSE,
    qr_code_id TEXT UNIQUE,
    qr_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Document Shares (QR Code Sharing Tracking)
CREATE TABLE IF NOT EXISTS public.document_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES public.medical_documents(id) ON DELETE CASCADE,
    shared_by UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    qr_code TEXT UNIQUE NOT NULL,
    access_code TEXT NOT NULL,
    doctor_name TEXT,
    doctor_contact TEXT,
    purpose TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    access_count INTEGER DEFAULT 0,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Appointments
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    doctor_name TEXT NOT NULL,
    doctor_specialty TEXT,
    hospital_name TEXT NOT NULL,
    appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
    appointment_type TEXT CHECK (appointment_type IN ('consultation', 'follow_up', 'procedure', 'test', 'vaccination', 'other')),
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'rescheduled', 'missed')),
    location TEXT,
    contact TEXT,
    notes TEXT,
    reminder_sent BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Medical Prescriptions
CREATE TABLE IF NOT EXISTS public.prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    doctor_name TEXT NOT NULL,
    hospital_name TEXT,
    prescription_date DATE NOT NULL,
    medications JSONB NOT NULL, -- [{name, dosage, frequency, duration, instructions}]
    diagnosis TEXT,
    notes TEXT,
    document_id UUID REFERENCES public.medical_documents(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- NOTIFICATIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT CHECK (type IN ('blood_request', 'appointment', 'document_share', 'system', 'urgent')),
    related_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- CHATBOT CONVERSATIONS
-- =============================================
CREATE TABLE IF NOT EXISTS public.chatbot_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    messages JSONB NOT NULL DEFAULT '[]',
    session_id TEXT NOT NULL,
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Profiles indexes
CREATE INDEX idx_profiles_blood_group ON public.profiles(blood_group);
CREATE INDEX idx_profiles_city ON public.profiles(city);
CREATE INDEX idx_profiles_location ON public.profiles(latitude, longitude);

-- Blood donors indexes
CREATE INDEX idx_blood_donors_user_id ON public.blood_donors(user_id);
CREATE INDEX idx_blood_donors_blood_group ON public.blood_donors(blood_group);
CREATE INDEX idx_blood_donors_available ON public.blood_donors(is_available);
CREATE INDEX idx_blood_donors_city ON public.blood_donors(city);
CREATE INDEX idx_blood_donors_location ON public.blood_donors(latitude, longitude);

-- Blood requests indexes
CREATE INDEX idx_blood_requests_blood_group ON public.blood_requests(blood_group);
CREATE INDEX idx_blood_requests_status ON public.blood_requests(status);
CREATE INDEX idx_blood_requests_urgency ON public.blood_requests(urgency_level);
CREATE INDEX idx_blood_requests_city ON public.blood_requests(city);
CREATE INDEX idx_blood_requests_location ON public.blood_requests(latitude, longitude);
CREATE INDEX idx_blood_requests_created_at ON public.blood_requests(created_at DESC);

-- Medical documents indexes
CREATE INDEX idx_medical_documents_user_id ON public.medical_documents(user_id);
CREATE INDEX idx_medical_documents_type ON public.medical_documents(document_type);
CREATE INDEX idx_medical_documents_qr ON public.medical_documents(qr_code_id);

-- Appointments indexes
CREATE INDEX idx_appointments_user_id ON public.appointments(user_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);
CREATE INDEX idx_appointments_status ON public.appointments(status);

-- Notifications indexes
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organ_pledges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.educational_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_request_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_conversations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Organ pledges policies
CREATE POLICY "Users can view own pledges" ON public.organ_pledges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own pledges" ON public.organ_pledges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own pledges" ON public.organ_pledges FOR UPDATE USING (auth.uid() = user_id);

-- Educational content policies (public read)
CREATE POLICY "Anyone can view educational content" ON public.educational_content FOR SELECT USING (true);

-- Blood donors policies
CREATE POLICY "Users can view own donor profile" ON public.blood_donors FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view available donors" ON public.blood_donors FOR SELECT USING (is_available = true);
CREATE POLICY "Users can insert own donor profile" ON public.blood_donors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own donor profile" ON public.blood_donors FOR UPDATE USING (auth.uid() = user_id);

-- Blood requests policies
CREATE POLICY "Users can view blood requests" ON public.blood_requests FOR SELECT USING (true);
CREATE POLICY "Users can insert blood requests" ON public.blood_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Users can update own requests" ON public.blood_requests FOR UPDATE USING (auth.uid() = requester_id);

-- Blood donations policies
CREATE POLICY "Users can view own donations" ON public.blood_donations FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.blood_donors WHERE id = donor_id AND user_id = auth.uid())
);
CREATE POLICY "Users can insert own donations" ON public.blood_donations FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.blood_donors WHERE id = donor_id AND user_id = auth.uid())
);

-- Blood request responses policies
CREATE POLICY "Users can view own responses" ON public.blood_request_responses FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.blood_donors WHERE id = donor_id AND user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.blood_requests WHERE id = request_id AND requester_id = auth.uid())
);
CREATE POLICY "Donors can insert responses" ON public.blood_request_responses FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.blood_donors WHERE id = donor_id AND user_id = auth.uid())
);
CREATE POLICY "Donors can update own responses" ON public.blood_request_responses FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.blood_donors WHERE id = donor_id AND user_id = auth.uid())
);

-- Medical documents policies
CREATE POLICY "Users can view own documents" ON public.medical_documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own documents" ON public.medical_documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own documents" ON public.medical_documents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own documents" ON public.medical_documents FOR DELETE USING (auth.uid() = user_id);

-- Document shares policies
CREATE POLICY "Users can view own shares" ON public.document_shares FOR SELECT USING (auth.uid() = shared_by);
CREATE POLICY "Anyone can view active shares with QR" ON public.document_shares FOR SELECT USING (is_active = true);
CREATE POLICY "Users can create shares" ON public.document_shares FOR INSERT WITH CHECK (auth.uid() = shared_by);
CREATE POLICY "Users can update own shares" ON public.document_shares FOR UPDATE USING (auth.uid() = shared_by);

-- Appointments policies
CREATE POLICY "Users can view own appointments" ON public.appointments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own appointments" ON public.appointments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own appointments" ON public.appointments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own appointments" ON public.appointments FOR DELETE USING (auth.uid() = user_id);

-- Prescriptions policies
CREATE POLICY "Users can view own prescriptions" ON public.prescriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own prescriptions" ON public.prescriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own prescriptions" ON public.prescriptions FOR UPDATE USING (auth.uid() = user_id);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Chatbot conversations policies
CREATE POLICY "Users can view own conversations" ON public.chatbot_conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own conversations" ON public.chatbot_conversations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own conversations" ON public.chatbot_conversations FOR UPDATE USING (auth.uid() = user_id);

-- =============================================
-- FUNCTIONS AND TRIGGERS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_organ_pledges_updated_at BEFORE UPDATE ON public.organ_pledges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_educational_content_updated_at BEFORE UPDATE ON public.educational_content FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blood_donors_updated_at BEFORE UPDATE ON public.blood_donors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blood_requests_updated_at BEFORE UPDATE ON public.blood_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blood_donations_updated_at BEFORE UPDATE ON public.blood_donations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medical_documents_updated_at BEFORE UPDATE ON public.medical_documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_prescriptions_updated_at BEFORE UPDATE ON public.prescriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate pledge number
CREATE OR REPLACE FUNCTION generate_pledge_number()
RETURNS TRIGGER AS $$
BEGIN
    NEW.pledge_number = 'OD-' || LPAD(CAST(EXTRACT(YEAR FROM NOW()) AS TEXT), 4, '0') || '-' || LPAD(CAST(FLOOR(RANDOM() * 999999) AS TEXT), 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_organ_pledge_number BEFORE INSERT ON public.organ_pledges FOR EACH ROW EXECUTE FUNCTION generate_pledge_number();

-- Function to update next eligible donation date
CREATE OR REPLACE FUNCTION update_next_eligible_date()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.last_donation_date IS NOT NULL THEN
        NEW.next_eligible_date = NEW.last_donation_date + INTERVAL '90 days';
        NEW.is_available = (NEW.next_eligible_date <= CURRENT_DATE);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_blood_donor_eligibility BEFORE INSERT OR UPDATE ON public.blood_donors FOR EACH ROW EXECUTE FUNCTION update_next_eligible_date();

-- =============================================
-- SAMPLE DATA FOR EDUCATIONAL CONTENT
-- =============================================

INSERT INTO public.educational_content (category, title, description, content, is_featured) VALUES
('organ', 'Understanding Organ Donation', 'Learn about the life-saving impact of organ donation', 'Organ donation is the process of surgically removing an organ or tissue from one person (the donor) and placing it into another person (the recipient). Every year, thousands of lives are saved through organ donation. One organ donor can save up to 8 lives and enhance the lives of 50 more people through tissue donation.', true),
('organ', 'Who Can Donate Organs?', 'Eligibility criteria for organ donation', 'Almost anyone can be an organ donor, regardless of age or medical history. What matters is the condition of your organs at the time of death. Even if you have a chronic illness, you may still be able to donate organs or tissues.', false),
('blood', 'Blood Donation 101', 'Everything you need to know about blood donation', 'Blood donation is a simple, safe process that takes about 10-15 minutes. One pint of blood can save up to three lives. Healthy adults who are at least 18 years old and weigh at least 50 kg can donate blood. You can donate every 3 months.', true),
('blood', 'Blood Groups and Compatibility', 'Understanding blood types and matching', 'There are 8 main blood groups: A+, A-, B+, B-, AB+, AB-, O+, O-. O- is the universal donor, while AB+ is the universal recipient. Understanding blood compatibility is crucial for safe transfusions.', true),
('health', 'Maintaining Your Health Records', 'Digital health record management tips', 'Keeping organized health records helps doctors provide better care. Store important documents like prescriptions, lab reports, and vaccination records. Digital storage makes sharing with healthcare providers easier and more secure.', false);

-- =============================================
-- VIEWS FOR COMMON QUERIES
-- =============================================

-- View for active blood requests with requester info
CREATE OR REPLACE VIEW active_blood_requests_view AS
SELECT 
    br.*,
    p.full_name as requester_name,
    p.phone as requester_phone
FROM public.blood_requests br
JOIN public.profiles p ON br.requester_id = p.id
WHERE br.status = 'active' AND br.required_by >= CURRENT_DATE
ORDER BY 
    CASE br.urgency_level
        WHEN 'critical' THEN 1
        WHEN 'urgent' THEN 2
        WHEN 'normal' THEN 3
    END,
    br.required_by ASC;

-- View for available blood donors
CREATE OR REPLACE VIEW available_donors_view AS
SELECT 
    bd.*,
    p.full_name,
    p.phone,
    p.email
FROM public.blood_donors bd
JOIN public.profiles p ON bd.user_id = p.id
WHERE bd.is_available = true AND bd.verified = true;

-- View for upcoming appointments
CREATE OR REPLACE VIEW upcoming_appointments_view AS
SELECT 
    a.*,
    p.full_name,
    p.phone
FROM public.appointments a
JOIN public.profiles p ON a.user_id = p.id
WHERE a.status = 'scheduled' AND a.appointment_date >= NOW()
ORDER BY a.appointment_date ASC;

-- =============================================
-- COMPLETION MESSAGE
-- =============================================
-- Schema created successfully! 
-- Next steps:
-- 1. Go to Supabase Dashboard > SQL Editor
-- 2. Create a new query
-- 3. Paste this entire SQL file
-- 4. Click "Run"
-- 5. Set up your .env.local file with Supabase credentials

