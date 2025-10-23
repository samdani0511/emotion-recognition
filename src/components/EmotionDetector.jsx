import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import Webcam from "react-webcam";

const EmotionDetector = () => {
  const webcamRef = useRef(null);
  const [emotion, setEmotion] = useState("Loading...");
  const [modelsLoaded, setModelsLoaded] = useState(false);

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = process.env.PUBLIC_URL + "/models";
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
    };
    loadModels();
  }, []);

  useEffect(() => {
    if (!modelsLoaded) return;

    const detect = async () => {
      if (
        webcamRef.current &&
        webcamRef.current.video.readyState === 4
      ) {
        const detections = await faceapi
          .detectAllFaces(
            webcamRef.current.video,
            new faceapi.TinyFaceDetectorOptions()
          )
          .withFaceExpressions();

        if (detections.length > 0) {
          const topEmotion = Object.entries(
            detections[0].expressions
          ).reduce((a, b) => (a[1] > b[1] ? a : b));
          setEmotion(topEmotion[0]);
        }
      }
    };

    const interval = setInterval(detect, 500);
    return () => clearInterval(interval);
  }, [modelsLoaded]);

  return (
    <div className="flex flex-col items-center mt-8 text-center">
      <h2 className="text-3xl font-bold mb-4">Emotion Recognition</h2>
      <Webcam
        ref={webcamRef}
        style={{
          width: 400,
          height: 300,
          borderRadius: "10px",
        }}
      />
      <p className="mt-4 text-2xl">
        Current Emotion: <strong>{emotion}</strong>
      </p>
    </div>
  );
};

export default EmotionDetector;

