# LifeLink - Connecting Lives, Saving Futures

A comprehensive healthcare platform with three core modules:

## 🩺 Features

### 1. Organ Donation Awareness
- Pledge registration with unique ID
- Educational content library
- NOTTO registry integration
- Witness verification system

### 2. Blood Donation Network (Primary Focus)
- Real-time blood matching system
- Geo-based donor search
- Urgent request system with priority levels
- Donation tracking and certificates

### 3. Health Records Vault
- Secure document storage
- QR code sharing with doctors
- Appointment management
- Digital prescriptions

### 4. AI & Voice Features
- AI-powered health chatbot (Gemini)
- Voice commands (Web Speech API)
- Multilingual support (Hindi TTS)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Supabase account

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up Supabase:**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to SQL Editor and run the entire `supabase-schema.sql` file
   - Enable authentication (Email/Password)
   - Get your project URL and anon key

3. **Configure environment:**
```bash
cp .env.local.example .env.local
```
Edit `.env.local` with your Supabase credentials and Gemini API key

4. **Run development server:**
```bash
npm run dev
```

5. **Open browser:**
Navigate to `http://localhost:3000`

## 📁 Project Structure

```
├── app/                    # Next.js 14 app directory
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Main dashboard
│   ├── organ/             # Organ donation module
│   ├── blood/             # Blood donation module
│   └── vault/             # Health records module
├── components/            # Reusable components
├── lib/                   # Utilities and configs
└── public/               # Static assets
```

## 🎨 Design System

- **Primary**: Medical Blue (#2563EB)
- **Accent**: Life Red (#DC2626)
- **Success**: Hope Green (#059669)
- **Font**: Poppins

## 🔒 Security Features

- Row Level Security (RLS) on all tables
- Secure document storage
- Encrypted QR code sharing
- HIPAA-compliant data handling

## 📱 Responsive Design

Fully responsive design optimized for:
- Desktop (1920px+)
- Tablet (768px - 1919px)
- Mobile (320px - 767px)

## 🌐 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📄 License

MIT License - Built for social impact

---

**LifeLink** - Empowering healthcare, one connection at a time.

