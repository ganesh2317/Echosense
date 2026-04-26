import { useState, useCallback } from "react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { motion } from "framer-motion";
import { Mic, MicOff, Captions } from "lucide-react";

const GlobalSubtitles = () => {
  const [transcript, setTranscript] = useState("");
  
  const handleFinal = useCallback((text: string) => {
    setTranscript(prev => prev + " " + text);
  }, []);

  const { isListening, interimTranscript, startListening, stopListening, supported } = useSpeechRecognition(handleFinal);

  if (!supported) return null;

  const toggle = () => {
    if (isListening) stopListening();
    else startListening();
  };

  const displayText = (() => {
    const full = transcript.trim();
    const lastChunk = full.length > 120 ? "..." + full.slice(-120) : full;
    return lastChunk + (interimTranscript ? " " + interimTranscript : "");
  })();

  return (
    <>
      {/* Floating mic toggle */}
      <motion.button
        onClick={toggle}
        whileTap={{ scale: 0.9 }}
        className={`fixed bottom-24 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg backdrop-blur-md transition-colors ${
          isListening
            ? "bg-destructive text-destructive-foreground"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {isListening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </motion.button>

      {/* Subtitle bar */}
      {displayText.trim() && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-36 left-4 right-20 z-50"
        >
          <div className="flex items-start gap-2 rounded-xl bg-foreground/80 px-4 py-3 backdrop-blur-xl shadow-lg">
            <Captions className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            <p className="text-[12px] leading-relaxed text-primary-foreground/90 font-medium">
              {displayText}
              {isListening && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="ml-0.5 text-primary"
                >
                  |
                </motion.span>
              )}
            </p>
          </div>
        </motion.div>
      )}

      {/* Listening indicator */}
      {isListening && !displayText.trim() && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-36 left-4 z-50"
        >
          <div className="flex items-center gap-2 rounded-full bg-foreground/60 px-3 py-1.5 backdrop-blur-md">
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="h-2 w-2 rounded-full bg-destructive"
            />
            <span className="text-[10px] text-primary-foreground/70">Listening...</span>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default GlobalSubtitles;
