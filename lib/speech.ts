// Web Speech API utilities for voice commands and TTS

export class SpeechService {
  private recognition: any = null;
  private synthesis: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      // Speech Recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';
      }

      // Speech Synthesis
      this.synthesis = window.speechSynthesis;
      if (this.synthesis) {
        this.loadVoices();
        window.speechSynthesis.onvoiceschanged = () => {
          this.loadVoices();
        };
      }
    }
  }

  private loadVoices() {
    if (this.synthesis) {
      this.voices = this.synthesis.getVoices();
    }
  }

  // Start listening for voice commands
  startListening(
    onResult: (transcript: string) => void,
    onError?: (error: string) => void
  ): void {
    if (!this.recognition) {
      onError?.('Speech recognition not supported in this browser');
      return;
    }

    this.recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    this.recognition.onerror = (event: any) => {
      onError?.(event.error);
    };

    this.recognition.start();
  }

  // Stop listening
  stopListening(): void {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  // Text-to-Speech
  speak(text: string, lang: 'en' | 'hi' = 'en'): void {
    if (!this.synthesis) {
      console.error('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Select appropriate voice
    const voice = this.voices.find(v => 
      lang === 'hi' ? v.lang.startsWith('hi') : v.lang.startsWith('en')
    );
    
    if (voice) {
      utterance.voice = voice;
    }
    
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    this.synthesis.speak(utterance);
  }

  // Stop speaking
  stopSpeaking(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  // Parse voice commands
  parseCommand(transcript: string): {
    action: string;
    params: Record<string, any>;
  } | null {
    const lowerTranscript = transcript.toLowerCase();

    // Blood donation commands
    if (lowerTranscript.includes('find') && lowerTranscript.includes('donor')) {
      const bloodGroupMatch = lowerTranscript.match(/\b(a|b|ab|o)[+-]?\b/i);
      return {
        action: 'find_donors',
        params: {
          bloodGroup: bloodGroupMatch ? bloodGroupMatch[0].toUpperCase() : null,
        },
      };
    }

    if (lowerTranscript.includes('create') && lowerTranscript.includes('blood request')) {
      return {
        action: 'create_blood_request',
        params: {},
      };
    }

    // Navigation commands
    if (lowerTranscript.includes('go to') || lowerTranscript.includes('open')) {
      if (lowerTranscript.includes('dashboard')) {
        return { action: 'navigate', params: { page: 'dashboard' } };
      }
      if (lowerTranscript.includes('blood')) {
        return { action: 'navigate', params: { page: 'blood' } };
      }
      if (lowerTranscript.includes('organ')) {
        return { action: 'navigate', params: { page: 'organ' } };
      }
      if (lowerTranscript.includes('vault') || lowerTranscript.includes('records')) {
        return { action: 'navigate', params: { page: 'vault' } };
      }
    }

    // Chatbot activation
    if (lowerTranscript.includes('help') || lowerTranscript.includes('question')) {
      return {
        action: 'open_chatbot',
        params: {},
      };
    }

    return null;
  }
}

// Singleton instance
let speechServiceInstance: SpeechService | null = null;

export const getSpeechService = (): SpeechService => {
  if (!speechServiceInstance) {
    speechServiceInstance = new SpeechService();
  }
  return speechServiceInstance;
};

