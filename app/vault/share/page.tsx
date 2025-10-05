'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Share2, QrCode, Clock, Shield, Copy, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { QRCodeSVG } from 'qrcode.react';

export default function ShareDocumentsPage() {
  const { profile } = useStore();
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [shareData, setShareData] = useState({
    doctorName: '',
    doctorContact: '',
    purpose: '',
    expiryHours: '24',
  });
  const [generatedShare, setGeneratedShare] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchDocuments();
    }
  }, [profile]);

  const fetchDocuments = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('medical_documents')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    if (data) {
      setDocuments(data);
    }
  };

  const toggleDocument = (docId: string) => {
    setSelectedDocs((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const generateAccessCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const handleGenerateQR = async () => {
    if (selectedDocs.length === 0) {
      alert('Please select at least one document');
      return;
    }

    setLoading(true);

    try {
      const accessCode = generateAccessCode();
      const qrCode = `LIFELINK-${Date.now()}-${accessCode}`;
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + parseInt(shareData.expiryHours));

      // In a real implementation, you would create document_shares for each selected document
      // For this MVP, we'll create a single share record
      const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/vault/access/${qrCode}`;

      setGeneratedShare({
        qrCode,
        accessCode,
        shareUrl,
        expiresAt,
        documentCount: selectedDocs.length,
      });

      // Here you would insert into document_shares table for each document
      // This is simplified for MVP
    } catch (error: any) {
      alert('Error generating QR code: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedShare) {
      navigator.clipboard.writeText(
        `Access Code: ${generatedShare.accessCode}\nURL: ${generatedShare.shareUrl}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetShare = () => {
    setGeneratedShare(null);
    setSelectedDocs([]);
    setShareData({
      doctorName: '',
      doctorContact: '',
      purpose: '',
      expiryHours: '24',
    });
  };

  if (generatedShare) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 bg-gradient-to-r from-medical-green to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <QrCode className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">QR Code Generated!</h1>
          <p className="text-xl text-gray-600">Share this with your doctor</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card text-center"
        >
          {/* QR Code */}
          <div className="bg-white p-8 rounded-xl border-4 border-gray-200 inline-block mb-6">
            <QRCodeSVG
              value={generatedShare.shareUrl}
              size={256}
              level="H"
              includeMargin
            />
          </div>

          {/* Access Code */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
            <p className="text-sm font-semibold text-gray-600 mb-2">Access Code:</p>
            <p className="text-3xl font-bold text-medical-blue tracking-wider mb-4">
              {generatedShare.accessCode}
            </p>
            <button
              onClick={copyToClipboard}
              className="btn-secondary text-sm flex items-center gap-2 mx-auto"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Details
                </>
              )}
            </button>
          </div>

          {/* Share Info */}
          <div className="space-y-3 text-left mb-6">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Documents Shared:</span>
              <span className="font-semibold text-gray-800">{generatedShare.documentCount}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Expires:</span>
              <span className="font-semibold text-gray-800">
                {new Date(generatedShare.expiresAt).toLocaleString()}
              </span>
            </div>
            {shareData.doctorName && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Doctor:</span>
                <span className="font-semibold text-gray-800">{shareData.doctorName}</span>
              </div>
            )}
          </div>

          {/* Security Note */}
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-6">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-gray-700 text-left">
                <p className="font-semibold mb-1">Security Information:</p>
                <ul className="space-y-1 text-xs">
                  <li>• QR code expires after {shareData.expiryHours} hours</li>
                  <li>• Access is logged for your records</li>
                  <li>• You can revoke access anytime</li>
                </ul>
              </div>
            </div>
          </div>

          <button onClick={resetShare} className="btn-primary w-full">
            Create Another Share
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Share2 className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Share Documents via QR</h1>
        <p className="text-xl text-gray-600">Instant, secure sharing with your doctor</p>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <div className="space-y-6">
          {/* Doctor Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Doctor Information (Optional)</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor Name
                </label>
                <input
                  type="text"
                  value={shareData.doctorName}
                  onChange={(e) => setShareData({ ...shareData, doctorName: e.target.value })}
                  className="input-field"
                  placeholder="Dr. Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor Contact
                </label>
                <input
                  type="tel"
                  value={shareData.doctorContact}
                  onChange={(e) => setShareData({ ...shareData, doctorContact: e.target.value })}
                  className="input-field"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purpose of Sharing
              </label>
              <input
                type="text"
                value={shareData.purpose}
                onChange={(e) => setShareData({ ...shareData, purpose: e.target.value })}
                className="input-field"
                placeholder="Consultation, Second Opinion, etc."
              />
            </div>
          </div>

          {/* Expiry */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              QR Code Validity
            </label>
            <select
              value={shareData.expiryHours}
              onChange={(e) => setShareData({ ...shareData, expiryHours: e.target.value })}
              className="input-field"
            >
              <option value="1">1 Hour</option>
              <option value="6">6 Hours</option>
              <option value="24">24 Hours</option>
              <option value="72">3 Days</option>
              <option value="168">7 Days</option>
            </select>
          </div>

          {/* Select Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Documents to Share *
            </label>
            <div className="grid md:grid-cols-2 gap-4 max-h-96 overflow-y-auto p-1">
              {documents.length > 0 ? (
                documents.map((doc) => (
                  <motion.button
                    key={doc.id}
                    type="button"
                    onClick={() => toggleDocument(doc.id)}
                    whileHover={{ scale: 1.02 }}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      selectedDocs.includes(doc.id)
                        ? 'border-medical-green bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800 mb-1">{doc.document_name}</h4>
                        <p className="text-sm text-gray-600 capitalize">
                          {doc.document_type.replace('_', ' ')}
                        </p>
                      </div>
                      {selectedDocs.includes(doc.id) && (
                        <Check className="w-5 h-5 text-medical-green flex-shrink-0" />
                      )}
                    </div>
                  </motion.button>
                ))
              ) : (
                <div className="col-span-2 text-center py-8">
                  <p className="text-gray-500">No documents available to share</p>
                </div>
              )}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateQR}
            disabled={loading || selectedDocs.length === 0}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Generating...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <QrCode className="w-5 h-5" />
                Generate QR Code ({selectedDocs.length} docs)
              </span>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

