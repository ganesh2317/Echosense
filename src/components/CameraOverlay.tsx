import { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Scan, VideoOff, Loader2 } from "lucide-react";
import * as faceapi from "face-api.js";
import { useFaceDetection } from "@/hooks/useFaceDetection";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { getAllPeople, Person, addConversation } from "@/lib/personStore";
import FaceBoxCard from "./FaceBoxCard";
import { generateMockSummary } from "@/lib/memoryUtils";
import { toast } from "sonner";
import { Mic, StopCircle } from "lucide-react";

const CameraOverlay = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [videoSize, setVideoSize] = useState({ width: 640, height: 480 });
  const [matchedPeople, setMatchedPeople] = useState<Map<number, Person | null>>(new Map());

  const [lockedPerson, setLockedPerson] = useState<Person | null>(null);
  const [faceDetectionActive, setFaceDetectionActive] = useState(true);

  const { detectedFaces, isModelLoaded, loadingStatus, startDetection, stopDetection } = useFaceDetection();

  const recognizedPerson = Array.from(matchedPeople.values()).find((p) => p !== null) || null;

  // Load latest people from store every time component mounts or renders
  const knownPeopleList = getAllPeople();
  const people = useRef<Person[]>(knownPeopleList);

  // Wire abstract recognition hook natively
  const { lines, interim, isListening, start, stop } = useSpeechRecognition(recognizedPerson?.name || 'Person');

  const chatFeedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatFeedRef.current) {
      chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
    }
  }, [lines, interim]);

  useEffect(() => {
    people.current = getAllPeople();
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false, // Must be false to prevent Windows Media Foundation from locking the microphone away from the Speech API
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
        setCameraError(null);

        // Get actual video dimensions
        const { videoWidth, videoHeight } = videoRef.current;
        if (videoWidth && videoHeight) {
          setVideoSize({ width: videoWidth, height: videoHeight });
        }
      }
    } catch (err: any) {
      setCameraError(err.message || "Camera access denied");
    }
  }, []);

  // Start detection when camera and model are ready
  useEffect(() => {
    if (cameraActive && isModelLoaded && videoRef.current) {
      startDetection(videoRef.current);
    }
    return () => stopDetection();
  }, [cameraActive, isModelLoaded, startDetection, stopDetection]);

  // Track container size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Match detected faces to known people using true descriptor matching
  useEffect(() => {
    const newMatches = new Map<number, Person | null>();
    const activeKnownPeople = people.current;
    const DISTANCE_THRESHOLD = 0.55; // Lower is stricter

    detectedFaces.forEach((face, idx) => {
      let bestMatch: Person | null = null;
      let minDistance = DISTANCE_THRESHOLD;

      if (face.descriptor) {
        activeKnownPeople.forEach((person) => {
          if (person.faceDescriptor && person.faceDescriptor.length > 0) {
            // Restore Float32Array from saved standard array
            const storedDescriptor = new Float32Array(person.faceDescriptor);
            const distance = faceapi.euclideanDistance(face.descriptor!, storedDescriptor);
            
            if (distance < minDistance) {
              minDistance = distance;
              bestMatch = person;
            }
          }
        });
      }
      newMatches.set(idx, bestMatch);
    });
    setMatchedPeople(newMatches);
  }, [detectedFaces]);

  // Auto-start camera
  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
    };
  }, [startCamera]);

  // Step 5 - Start conversation
  const startConversation = async () => {
    if (!window.isSecureContext) {
      alert('Speech Recognition requires HTTPS. Please use https://localhost:8080');
      return;
    }
    if (!('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window)) {
      alert('Please use Chrome or Edge browser for speech recognition.');
      return;
    }
    
    // Stop face detection first to freeze CPU overhead
    stopDetection();
    setLockedPerson(recognizedPerson);
    setFaceDetectionActive(false);
    
    // Wait 500ms for mic and CPU bounds to be fully released
    await new Promise(resolve => setTimeout(resolve, 500));
    
    start();
  };

  // Step 6 - Stop conversation
  const stopConversation = () => {
    const finalLines = stop();
    
    // Save to memory/database
    if (finalLines.length > 0 && recognizedPerson) {
      const fullText = finalLines.map(m => `${m.speaker}: ${m.text}`).join("\n");
      const { summary, topics } = generateMockSummary(fullText);
      addConversation(
        recognizedPerson.id, 
        summary, 
        topics, 
        finalLines.map((m) => ({ speaker: m.speaker, text: m.text }))
      );
      toast.success("Conversation Saved");
    }
    
    // Restart face detection for next person
    setLockedPerson(null);
    setFaceDetectionActive(true);
    if (videoRef.current) {
      startDetection(videoRef.current);
    }
  };

  return (
    <div ref={containerRef} className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-foreground/95">
      {/* Video feed */}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        playsInline
        muted
        style={{ transform: "scaleX(-1)" }} // Mirror for selfie
      />

      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/20 via-transparent to-foreground/40" />

      {/* Loading state */}
      <AnimatePresence>
        {(!isModelLoaded || !cameraActive) && !cameraError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-foreground/80 backdrop-blur-md"
          >
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-caption text-primary-foreground/70">{loadingStatus}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera error */}
      {cameraError && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-foreground/90">
          <VideoOff className="h-10 w-10 text-destructive" />
          <p className="text-caption text-primary-foreground/70 text-center px-6">
            Camera access needed for face recognition
          </p>
          <button
            onClick={startCamera}
            className="glass-button mt-2 text-caption text-primary"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Status bar */}
      <div className="relative z-10 flex items-center justify-between p-4">
        <div className="flex items-center gap-2 rounded-full bg-foreground/40 px-3 py-1.5 backdrop-blur-md">
          <Camera className="h-3.5 w-3.5 text-primary-foreground" />
          <span className="text-[11px] font-medium text-primary-foreground">
            {!cameraActive
              ? "Starting camera..."
              : !isModelLoaded
              ? "Loading AI..."
              : detectedFaces.length > 0
              ? `${detectedFaces.length} face${detectedFaces.length > 1 ? "s" : ""} detected`
              : "Scanning..."}
          </span>
        </div>
        {cameraActive && isModelLoaded && detectedFaces.length === 0 && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          >
            <Scan className="h-5 w-5 text-primary" />
          </motion.div>
        )}
        {detectedFaces.length > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-safe/20"
          >
            <div className="h-2.5 w-2.5 rounded-full bg-safe pulse-ring" />
          </motion.div>
        )}
      </div>

      {/* Scan line when no faces */}
      {cameraActive && isModelLoaded && detectedFaces.length === 0 && (
        <div className="scan-line absolute inset-x-0 h-24 z-10" />
      )}

      {/* Corner brackets */}
      <div className="absolute left-4 top-16 h-8 w-8 border-l-2 border-t-2 border-primary/40 rounded-tl-lg z-10" />
      <div className="absolute right-4 top-16 h-8 w-8 border-r-2 border-t-2 border-primary/40 rounded-tr-lg z-10" />
      <div className="absolute bottom-16 left-4 h-8 w-8 border-b-2 border-l-2 border-primary/40 rounded-bl-lg z-10" />
      <div className="absolute bottom-16 right-4 h-8 w-8 border-b-2 border-r-2 border-primary/40 rounded-br-lg z-10" />

      {/* Static locked recognized state */}
      {lockedPerson && (
        <div style={{
          position: 'absolute',
          top: 16,
          left: 16,
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px 16px',
          borderRadius: 10,
          fontSize: 15,
          zIndex: 50,
        }}>
          ✓ {lockedPerson.name} · {lockedPerson.relationship}
        </div>
      )}

      {/* Face detection boxes with person info */}
      {!lockedPerson && containerSize.width > 0 && detectedFaces.map((face, idx) => {
        const person = matchedPeople.get(idx) ?? null;
        // Mirror the x coordinate since video is mirrored
        const mirroredBox = {
          ...face,
          x: videoSize.width - face.x - face.width,
        };
        return (
          <FaceBoxCard
            key={`fb-${idx}-${(face as any).label ?? idx}`}
            person={person}
            box={mirroredBox}
            videoWidth={videoSize.width}
            videoHeight={videoSize.height}
            containerWidth={containerSize.width}
            containerHeight={containerSize.height}
            isNew={!person}
          />
        );
      })}

      {/* Step 7 — Render the subtitles and controls */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col justify-end bg-gradient-to-t from-background/95 via-background/80 to-transparent p-4 pb-6 pt-20">
        
        {isListening && (
          <div 
            ref={chatFeedRef}
            style={{
              position: 'absolute',
              bottom: '80px',
              left: '12px',
              right: '12px',
              height: '260px',
              background: 'transparent',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              zIndex: 50,
              pointerEvents: 'none',
              overflowY: 'auto'
            }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {lines.slice(-8).map((line) => (
                <div
                  key={line.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    padding: '3px 8px',
                    animation: 'slideUp 0.3s ease forwards',
                  }}
                >
                  <div style={{
                    width: 22, height: 22,
                    borderRadius: '50%',
                    background: line.speaker === 'You'
                      ? 'rgba(59,47,107,0.85)'
                      : 'rgba(12,58,82,0.85)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 600,
                    flexShrink: 0,
                    marginTop: 1,
                    color: line.speaker === 'You' ? '#a78bfa' : '#38bdf8',
                  }}>
                    {line.speaker === 'You' ? 'Y' : line.speaker[0]?.toUpperCase()}
                  </div>
                  <div style={{
                    fontSize: 14,
                    lineHeight: 1.45,
                    background: 'rgba(0,0,0,0.55)',
                    padding: '3px 8px',
                    borderRadius: 6,
                    backdropFilter: 'blur(4px)',
                  }}>
                    <span style={{
                      fontWeight: 700,
                      color: line.speaker === 'You' ? '#a78bfa' : '#38bdf8',
                      marginRight: 6,
                    }}>
                      {line.speaker}
                    </span>
                    <span style={{ color: '#ffffff' }}>{line.text}</span>
                  </div>
                </div>
              ))}

              {interim && (
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '3px 8px',
                  opacity: 0.6,
                }}>
                  <div style={{
                    width: 22, height: 22,
                    borderRadius: '50%',
                    background: 'rgba(59,47,107,0.85)',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11, fontWeight: 600,
                    color: '#a78bfa', flexShrink: 0,
                  }}>Y</div>
                  <div style={{
                    fontSize: 14,
                    background: 'rgba(0,0,0,0.45)',
                    padding: '3px 8px',
                    borderRadius: 6,
                    backdropFilter: 'blur(4px)',
                    fontStyle: 'italic',
                    color: '#ccc',
                  }}>
                    <span style={{
                      color: '#a78bfa',
                      fontWeight: 700,
                      marginRight: 6,
                    }}>You</span>
                    {interim}...
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 relative z-50 mt-4">
          {!isListening && (
            <div className="text-sm text-primary-foreground/80 font-medium px-2 flex-1">
              {recognizedPerson 
                ? `Ready to talk with ${recognizedPerson.name.split(" ")[0]}?` 
                : "Detecting faces..."}
            </div>
          )}
          
          {isListening ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={stopConversation}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-destructive text-destructive-foreground shadow-lg hover:bg-destructive/90 w-full"
            >
              <StopCircle className="h-5 w-5" />
              <span className="font-semibold">Stop Conversation</span>
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={startConversation}
              disabled={!recognizedPerson}
              className={`flex h-12 w-full max-w-[200px] items-center justify-center gap-2 rounded-full shadow-lg font-semibold transition-all ${
                recognizedPerson 
                  ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                  : "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"
              }`}
            >
              <Mic className="h-5 w-5" />
              <span>Start Conversation</span>
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CameraOverlay;
