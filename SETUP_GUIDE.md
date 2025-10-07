# LifeLink - Complete Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup Supabase

1. **Create a Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up for a free account
   - Create a new project

2. **Create Database Tables**
   - Go to your Supabase dashboard
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"
   - Copy the ENTIRE contents of `supabase-schema.sql`
   - Paste it into the SQL editor
   - Click "Run" (this will take 10-15 seconds)
   - You should see "Success. No rows returned" - this is correct!

3. **Enable Authentication**
   - In Supabase dashboard, go to "Authentication" → "Providers"
   - Make sure "Email" is enabled (it should be by default)

4. **Create Storage Bucket**
   - Go to "Storage" in the left sidebar
   - Click "New bucket"
   - Name: `medical-documents`
   - Make it **Public** (check the public checkbox)
   - Click "Create bucket"

5. **Get Your Credentials**
   - Go to "Settings" → "API"
   - Copy the "Project URL" 
   - Copy the "anon public" key

### Step 3: Setup Gemini AI API

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Get API Key"
3. Create a new API key
4. Copy the API key

### Step 4: Configure Environment Variables

1. Create `.env.local` file in the project root:
```bash
# In Windows Command Prompt or PowerShell:
copy .env.local.example .env.local

# Or create manually
```

2. Edit `.env.local` and add your credentials:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Google Gemini API
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-api-key-here

# App Configuration  
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 5: Run the Application
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

---

## 📋 Detailed Feature Guide

### Module 1: Organ Donation
- **Register Pledge**: Complete the organ donation pledge form
- **View Pledges**: Track your pledge status
- **Educational Content**: Learn about organ donation
- **NOTTO Integration**: Option to register with national registry

### Module 2: Blood Donation Network (Primary Focus)
- **Register as Donor**: Complete blood donor registration
- **Create Blood Request**: Post urgent blood requirements
- **Find Donors**: Search by blood group and location
- **Real-time Matching**: Get notified of compatible donors
- **Geo-based Search**: Find donors near you

### Module 3: Health Records Vault
- **Upload Documents**: Store medical records securely
  - Supported formats: PDF, JPG, PNG, DOC (Max 10MB)
  - Document types: Prescriptions, Lab Reports, Scans, etc.
- **QR Code Sharing**: Generate temporary QR codes for doctors
  - Select documents to share
  - Set expiry time (1 hour to 7 days)
  - Doctor can scan and access instantly
- **Appointment Management**: Schedule and track appointments
- **Secure Storage**: All documents encrypted in Supabase

### AI Features
- **Chatbot**: Click the blue chat button (bottom-right)
  - Ask health-related questions
  - Get information about blood/organ donation
  - 24/7 AI assistance powered by Gemini

- **Voice Commands**: Click the green mic button (bottom-left)
  - Say: "Find O+ donors near me"
  - Say: "Go to blood donation"
  - Say: "Open health vault"
  - Supports Hindi TTS for responses

---

## 🔧 Troubleshooting

### Common Issues

**1. Database Error: "relation does not exist"**
- Solution: You didn't run the SQL schema. Go back to Step 2.2 and run the entire `supabase-schema.sql` file.

**2. Authentication Error**
- Solution: Check your `.env.local` file has correct Supabase URL and anon key
- Make sure you copied from the correct project

**3. File Upload Error**
- Solution: Create the `medical-documents` storage bucket in Supabase (Step 2.4)
- Make sure it's set to **Public**

**4. Chatbot Not Responding**
- Solution: Verify your Gemini API key is correct in `.env.local`
- Check browser console for errors (F12)

**5. Voice Command Not Working**
- Solution: Voice features require HTTPS in production
- In development, allow microphone access when prompted
- Make sure you're using Chrome/Edge (best support)

**6. "Module not found" errors**
- Solution: Delete `node_modules` folder and run `npm install` again

---

## 🌐 Deployment (Production)

### Deploy to Vercel (Recommended)

1. Push your code to GitHub (exclude `.env.local`)

2. Go to [vercel.com](https://vercel.com)

3. Click "Import Project" → Select your GitHub repository

4. Add Environment Variables in Vercel:
   - Go to "Settings" → "Environment Variables"
   - Add all variables from your `.env.local`
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel URL

5. Click "Deploy"

6. Update Supabase URL Whitelist:
   - Go to Supabase → "Authentication" → "URL Configuration"
   - Add your Vercel URL to "Site URL"

---

## 🎨 Customization

### Change Colors
Edit `tailwind.config.ts`:
```typescript
colors: {
  medical: {
    blue: '#YOUR_COLOR',    // Primary
    red: '#YOUR_COLOR',     // Accent
    green: '#YOUR_COLOR',   // Success
  },
},
```

### Change Logo
Replace logo rendering in:
- `app/page.tsx` (Landing page)
- `components/Navigation.tsx`

---

## 📱 Testing the Application

### Test Account Creation
1. Go to `/auth/signup`
2. Create account with email & password
3. Fill in profile details

### Test Blood Donation Flow
1. Register as blood donor (`/blood/donor/register`)
2. Create a blood request (`/blood/request`)
3. Search for donors by blood group

### Test Health Vault
1. Upload a test document (`/vault/upload`)
2. Generate QR code to share (`/vault/share`)
3. Create an appointment (`/vault/appointments/new`)

### Test AI Features
1. Click chat button → Ask: "What is organ donation?"
2. Click mic button → Say: "Find O+ donors near me"

---

## 🔐 Security Features

- **Row Level Security (RLS)**: Enabled on all tables
- **Encrypted Storage**: Documents encrypted at rest
- **Temporary Sharing**: QR codes expire automatically
- **Access Logging**: All document access tracked
- **HIPAA-Compliant**: Secure data handling practices

---

## 📊 Database Schema Overview

**Core Tables:**
- `profiles` - User profiles
- `organ_pledges` - Organ donation pledges
- `blood_donors` - Blood donor profiles
- `blood_requests` - Blood requests
- `blood_donations` - Donation history
- `medical_documents` - Health records
- `document_shares` - QR sharing tracking
- `appointments` - Appointment management
- `educational_content` - Learning resources

All tables have:
- Row Level Security enabled
- Automatic timestamps
- Indexed for performance

---

## 💡 Tips for Production

1. **Enable Email Verification**
   - Supabase → Authentication → Settings
   - Enable "Email Confirmations"

2. **Set Up Custom Domain**
   - Configure in Vercel settings
   - Update Supabase allowed URLs

3. **Monitor Usage**
   - Check Supabase dashboard for usage
   - Free tier: 500MB database, 1GB file storage

4. **Backup Database**
   - Supabase → Database → Backups
   - Enable daily backups (paid plans)

5. **Performance**
   - All tables are indexed
   - Images should be optimized before upload
   - Use lazy loading for document lists

---

## 🆘 Support

If you encounter issues:

1. Check the console (F12 in browser) for errors
2. Verify all environment variables are set correctly
3. Ensure Supabase SQL schema was run completely
4. Check that storage bucket is created and public

---

## 🎯 MVP Features Included

✅ Complete authentication system
✅ Organ donation pledge registration
✅ Blood donation network with real matching
✅ Geo-based donor search
✅ Health records vault with upload
✅ QR code sharing system
✅ Appointment management
✅ AI chatbot (Gemini)
✅ Voice commands
✅ Multilingual TTS support
✅ Responsive design
✅ Production-ready security

---

**LifeLink** - Connecting Lives, Saving Futures 💙❤️💚

