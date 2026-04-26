import { useRef, useState } from 'react';

const SpeechRecognitionAPI =
  (window as any).SpeechRecognition ||
  (window as any).webkitSpeechRecognition;

let _recognition: any = null;

export function useSpeechRecognition(recognizedName: string) {
  const [lines, setLines] = useState<{id:number,speaker:string,text:string}[]>([]);
  const [interim, setInterim] = useState('');
  const [isListening, setIsListening] = useState(false);
  
  const linesRef = useRef<{id:number,speaker:string,text:string}[]>([]);
  const isRunningRef = useRef(false);
  const nameRef = useRef(recognizedName);
  nameRef.current = recognizedName;

  const getRecognition = () => {
    if (!_recognition && SpeechRecognitionAPI) {
      _recognition = new SpeechRecognitionAPI();
      _recognition.continuous = true;
      _recognition.interimResults = true;
      _recognition.lang = 'en-IN';
      _recognition.maxAlternatives = 1;
      _recognition.serviceURI = undefined;

      _recognition.onstart = () => {};

      // Audio capture events successfully normalized

      _recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        if (interimTranscript) {
          setInterim(interimTranscript);
        }
        
        if (finalTranscript.trim()) {
          const last = linesRef.current;
          const prevSpeaker = last.length > 0 
            ? last[last.length - 1].speaker 
            : nameRef.current;
          const speaker = prevSpeaker === 'You' ? nameRef.current : 'You';
          const entry = { 
            id: Date.now(), 
            speaker, 
            text: finalTranscript.trim() 
          };
          linesRef.current = [...linesRef.current, entry];
          setLines([...linesRef.current]);
          setInterim('');
        }
      };

      _recognition.onerror = (event: any) => {
        console.error('[ERROR]', event.error);
        if (event.error === 'aborted' || event.error === 'no-speech') {
          return; // ignore, onend will restart
        }
        if (event.error === 'not-allowed') {
          alert('Microphone blocked. Please allow microphone access.');
          isRunningRef.current = false;
          setIsListening(false);
        }
      };

      _recognition.onend = () => {
        if (isRunningRef.current) {
          setTimeout(() => {
            try { _recognition.start(); } catch(e) {}
          }, 300);
        }
      };
    }
    return _recognition;
  };

  const start = async () => {
    linesRef.current = [];
    setLines([]);
    setInterim('');
    isRunningRef.current = true;
    setIsListening(true);
    const rec = getRecognition();
    if (!rec) {
      alert('Speech Recognition not supported. Use Chrome or Edge.');
      return;
    }
    try {
      rec.start();
    } catch(e) {
      console.log('[START ERROR]', e);
    }
  };

  const stop = () => {
    isRunningRef.current = false;
    setIsListening(false);
    setInterim('');
    try { _recognition?.stop(); } catch(e) {}
    return linesRef.current;
  };

  return { lines, interim, isListening, start, stop };
}
