'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { getSpeechService } from '@/lib/speech';
import { useRouter } from 'next/navigation';

export default function VoiceCommand() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const speechService = getSpeechService();

  const startListening = () => {
    setIsListening(true);
    setTranscript('');
    setError('');
    setShowPopup(true);

    speechService.startListening(
      (text) => {
        setTranscript(text);
        handleVoiceCommand(text);
        setIsListening(false);
      },
      (err) => {
        setError(err);
        setIsListening(false);
      }
    );
  };

  const stopListening = () => {
    speechService.stopListening();
    setIsListening(false);
  };

  const handleVoiceCommand = (text: string) => {
    const command = speechService.parseCommand(text);

    if (!command) {
      speechService.speak('Sorry, I did not understand that command.');
      return;
    }

    switch (command.action) {
      case 'find_donors':
        const bloodGroup = command.params.bloodGroup || '';
        speechService.speak(`Searching for ${bloodGroup} blood donors near you.`);
        router.push(`/blood/donors${bloodGroup ? `?blood_group=${bloodGroup}` : ''}`);
        break;

      case 'create_blood_request':
        speechService.speak('Opening blood request form.');
        router.push('/blood/request');
        break;

      case 'navigate':
        const page = command.params.page;
        speechService.speak(`Navigating to ${page}.`);
        router.push(`/${page === 'dashboard' ? 'dashboard' : page}`);
        break;

      case 'open_chatbot':
        speechService.speak('Opening health assistant.');
        // Chatbot is always available as floating button
        break;

      default:
        speechService.speak('Command not recognized.');
    }

    setTimeout(() => {
      setShowPopup(false);
    }, 3000);
  };

  return (
    <>
      {/* Voice Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={isListening ? stopListening : startListening}
        className={`fixed bottom-6 left-6 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center z-50 transition-colors ${
          isListening
            ? 'bg-medical-red animate-pulse'
            : 'bg-medical-green hover:bg-green-700'
        }`}
      >
        {isListening ? (
          <MicOff className="w-7 h-7 text-white" />
        ) : (
          <Mic className="w-7 h-7 text-white" />
        )}
      </motion.button>

      {/* Voice Command Popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 left-6 w-80 bg-white rounded-2xl shadow-2xl z-50 p-6"
          >
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              {isListening ? (
                <>
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Mic className="w-8 h-8 text-medical-red" />
                  </motion.div>
                  <h3 className="font-bold text-gray-800 mb-2">Listening...</h3>
                  <p className="text-sm text-gray-600">
                    Speak your command now
                  </p>
                </>
              ) : transcript ? (
                <>
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Volume2 className="w-8 h-8 text-medical-green" />
                  </div>
                  <h3 className="font-bold text-gray-800 mb-2">You said:</h3>
                  <p className="text-sm text-gray-600 mb-4">"{transcript}"</p>
                  <p className="text-xs text-medical-green">Processing command...</p>
                </>
              ) : error ? (
                <>
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MicOff className="w-8 h-8 text-medical-red" />
                  </div>
                  <h3 className="font-bold text-red-600 mb-2">Error</h3>
                  <p className="text-sm text-gray-600">{error}</p>
                </>
              ) : null}
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-xs font-bold text-gray-700 mb-2">Try saying:</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• "Find O+ donors near me"</li>
                <li>• "Go to blood donation"</li>
                <li>• "Open health vault"</li>
                <li>• "Create blood request"</li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

