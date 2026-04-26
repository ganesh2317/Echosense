import { useState, useRef, useCallback, useEffect } from "react";
import * as faceapi from "face-api.js";

interface DetectedFace {
  x: number;
  y: number;
  width: number;
  height: number;
  score: number;
  descriptor?: Float32Array;
  landmarks?: { x: number, y: number }[];
}

interface FaceDetectionHook {
  detectedFaces: DetectedFace[];
  isModelLoaded: boolean;
  loadingStatus: string;
  startDetection: (video: HTMLVideoElement) => void;
  stopDetection: () => void;
}

export function useFaceDetection(): FaceDetectionHook {
  const [detectedFaces, setDetectedFaces] = useState<DetectedFace[]>([]);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("Loading AI models...");
  const animFrameRef = useRef<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model/";
      try {
        setLoadingStatus("Loading face detection model...");
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        setLoadingStatus("Loading face landmark model...");
        await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
        setLoadingStatus("Loading face recognition model...");
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        setIsModelLoaded(true);
        setLoadingStatus("Ready");
      } catch (err) {
        console.error("Failed to load face-api models:", err);
        setLoadingStatus("Failed to load AI models");
      }
    };
    loadModels();
  }, []);

  const detect = useCallback(async (video: HTMLVideoElement) => {
    if (!video || video.paused || video.ended || !isModelLoaded) return;

    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 }))
        .withFaceLandmarks(true)
        .withFaceDescriptors();

      const faces: DetectedFace[] = detections.map((d) => ({
        x: d.detection.box.x,
        y: d.detection.box.y,
        width: d.detection.box.width,
        height: d.detection.box.height,
        score: d.detection.score,
        descriptor: d.descriptor,
        landmarks: d.landmarks.positions,
      }));

      setDetectedFaces(faces);
    } catch {}

    animFrameRef.current = requestAnimationFrame(() => detect(video));
  }, [isModelLoaded]);

  const startDetection = useCallback((video: HTMLVideoElement) => {
    videoRef.current = video;
    if (isModelLoaded) {
      detect(video);
    }
  }, [isModelLoaded, detect]);

  const stopDetection = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
    }
    setDetectedFaces([]);
  }, []);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return { detectedFaces, isModelLoaded, loadingStatus, startDetection, stopDetection };
}
