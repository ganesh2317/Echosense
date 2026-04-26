import { motion } from "framer-motion";
import { Mic, MicOff, Captions } from "lucide-react";

interface SubtitleOverlayProps {
  transcript: string;
  interimTranscript: string;
  isListening: boolean;
  onToggle: () => void;
}

const SubtitleOverlay = ({ transcript, interimTranscript, isListening, onToggle }: SubtitleOverlayProps) => {
  // Show last ~120 chars of transcript + interim
  const displayText = (() => {
    const full = transcript.trim();
    const lastChunk = full.length > 120 ? "..." + full.slice(-120) : full;
    return lastChunk + (interimTranscript ? " " + interimTranscript : "");
  })();

  return (
    <>
      {/* Mic toggle button */}
      <motion.button
        onClick={onToggle}
        whileTap={{ scale: 0.9 }}
        className={`absolute top-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
          isListening 
            ? "bg-destructive/80 text-destructive-foreground" 
            : "bg-foreground/30 text-primary-foreground/70"
        }`}
      >
        {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
      </motion.button>

      {/* Subtitle bar at bottom */}
      {displayText.trim() && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-4 left-4 right-4 z-20"
        >
          <div className="flex items-start gap-2 rounded-xl bg-foreground/70 px-4 py-3 backdrop-blur-xl">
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
          className="absolute bottom-4 left-4 z-20"
        >
          <div className="flex items-center gap-2 rounded-full bg-foreground/50 px-3 py-1.5 backdrop-blur-md">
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

export default SubtitleOverlay;
