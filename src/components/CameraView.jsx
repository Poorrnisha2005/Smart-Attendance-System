import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

export const CameraView = forwardRef(({ 
  onVideoReady, 
  className = '', 
  width = 640, 
  height = 480 
}, ref) => {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);

  useImperativeHandle(ref, () => ({
    getVideoElement: () => videoRef.current
  }));

  useEffect(() => {
    let stream = null;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: width }, height: { ideal: height }, facingMode: 'user' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Unable to access camera. Please check permissions.");
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [width, height]);

  const handleLoadedMetadata = () => {
    if (onVideoReady && videoRef.current) {
      onVideoReady(videoRef.current);
    }
  };

  return (
    <div className={`relative overflow-hidden bg-gray-900 rounded-2xl flex items-center justify-center ${className}`}>
      {error ? (
        <div className="text-red-400 p-4 text-center">
          {error}
        </div>
      ) : (
        <video
          ref={videoRef}
          onLoadedMetadata={handleLoadedMetadata}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover mirror"
          style={{ transform: 'scaleX(-1)' }} // Mirror the video for user-facing camera natural feel
        />
      )}
    </div>
  );
});
