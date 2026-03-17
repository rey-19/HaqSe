import { useState, useEffect, useCallback } from "react";
import { Mic, MicOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceAccessibilityFABProps {
  onTranscript?: (text: string) => void;
}

const VoiceAccessibilityFAB = ({ onTranscript }: VoiceAccessibilityFABProps) => {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { speechLang, voiceTooltip } = useLanguage();

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) setSupported(false);
  }, []);

  const handleClick = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: "Speech Recognition not supported", description: "Try using Chrome or Edge.", variant: "destructive" });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      toast({ title: "Could not recognize speech", description: "Please try again.", variant: "destructive" });
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase().trim();
      toast({ title: "Voice Input", description: `"${transcript}"` });

      if (transcript.includes("dashboard") || transcript.includes("admin")) {
        navigate("/admin");
      } else if (transcript.includes("home")) {
        navigate("/");
      } else if (transcript.includes("discover") || transcript.includes("scan")) {
        navigate("/discover");
      } else if (transcript.includes("pricing") || transcript.includes("price")) {
        navigate("/pricing");
      } else {
        onTranscript?.(transcript);
      }
    };

    recognition.start();
  }, [navigate, toast, onTranscript, speechLang]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      <AnimatePresence>
        {listening && (
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-card border border-border text-foreground text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg"
          >
            Listening...
          </motion.span>
        )}
        {!listening && (
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-card border border-border text-muted-foreground text-xs px-3 py-1.5 rounded-full shadow-md hidden sm:block"
          >
            {voiceTooltip}
          </motion.span>
        )}
      </AnimatePresence>
      <button
        onClick={handleClick}
        disabled={!supported}
        aria-label="Voice accessibility assistant"
        className={`h-14 w-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
          listening
            ? "bg-destructive text-destructive-foreground animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.6)]"
            : "bg-primary text-primary-foreground shadow-[0_0_15px_hsl(var(--primary)/0.4)] hover:shadow-[0_0_25px_hsl(var(--primary)/0.6)] animate-pulse"
        }`}
      >
        {listening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
      </button>
    </div>
  );
};

export default VoiceAccessibilityFAB;
