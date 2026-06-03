import React, { useState, useEffect, useRef } from 'react';
import { CameraView } from '../components/CameraView';
import { Card, CardHeader } from '../components/ui/Card';
import { loadModels, detectFace, createFaceMatcher } from '../services/faceApi';
import { getAllUsers, markAttendance } from '../services/db';

export function Attendance() {
  const [isInitializing, setIsInitializing] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [status, setStatus] = useState({ type: 'info', text: 'Initializing scanner...' });
  const [usersCount, setUsersCount] = useState(0);
  
  const cameraRef = useRef(null);
  const matcherRef = useRef(null);
  const scanningRef = useRef(false);
  const cooldownRef = useRef(false);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    async function init() {
      try {
        await loadModels();
        const users = await getAllUsers();
        setUsersCount(users.length);
        
        if (users.length > 0) {
          matcherRef.current = createFaceMatcher(users);
        }
        
        setIsInitializing(false);
        setStatus({ type: 'info', text: 'Ready. Please look at the camera.' });
      } catch (err) {
        console.error(err);
        setStatus({ type: 'error', text: 'Failed to initialize system.' });
        setIsInitializing(false);
      }
    }
    init();

    return () => {
      scanningRef.current = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const scanFrame = async () => {
    if (!scanningRef.current || !cameraRef.current || !matcherRef.current || cooldownRef.current) {
      if (scanningRef.current) {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
      }
      return;
    }

    try {
      const videoEl = cameraRef.current.getVideoElement();
      if (videoEl && videoEl.readyState === 4) {
        const detection = await detectFace(videoEl);
        
        if (detection) {
          const match = matcherRef.current.findBestMatch(detection.descriptor);
          
          if (match.label !== 'unknown') {
            // Found a match!
            cooldownRef.current = true;
            // The label is the userId
            const userId = match.label;
            
            // Get user's actual name to display
            const users = await getAllUsers();
            const user = users.find(u => u.id === userId);
            
            const result = await markAttendance(userId);
            
            if (result.success) {
              setStatus({ type: 'success', text: `Attendance marked for ${user ? user.name : 'Unknown User'}` });
            } else {
              setStatus({ type: 'warning', text: `${user ? user.name : 'User'}: ${result.message}` });
            }
            
            // Wait 3 seconds before allowing next scan
            setTimeout(() => {
              cooldownRef.current = false;
              setStatus({ type: 'info', text: 'Ready. Please look at the camera.' });
            }, 3000);
          }
        }
      }
    } catch (err) {
      console.error("Scan error", err);
    }
    
    // Continue scanning
    if (scanningRef.current) {
      // Delay slightly to not overwhelm CPU
      setTimeout(() => {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
      }, 500); 
    }
  };

  useEffect(() => {
    if (!isInitializing && cameraReady && matcherRef.current) {
      scanningRef.current = true;
      scanFrame();
    }
    return () => {
      scanningRef.current = false;
    };
  }, [isInitializing, cameraReady]);

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto w-full pt-4">
      <Card>
        <CardHeader 
          title="Mark Attendance" 
          description={usersCount === 0 ? "No users registered yet." : "Look at the camera to automatically mark attendance."}
        />
        
        <div className="space-y-6">
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-gray-900 border-2 border-primary-500/20 shadow-xl shadow-primary-500/10">
            <CameraView 
              ref={cameraRef}
              onVideoReady={() => setCameraReady(true)}
              className="w-full h-full"
            />
            
            {isInitializing && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm text-white">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                  <p>Loading AI Models...</p>
                </div>
              </div>
            )}

            {!isInitializing && usersCount === 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm text-white text-center p-6">
                <p>Please register at least one face before marking attendance.</p>
              </div>
            )}

            {/* Scanning overlay effect */}
            {!isInitializing && usersCount > 0 && cameraReady && !cooldownRef.current && (
              <div className="absolute inset-x-0 h-1 bg-primary-500 shadow-[0_0_15px_rgba(139,92,246,0.8)] animate-scan"></div>
            )}
          </div>

          {status.text && (
            <div className={`p-4 rounded-xl text-center font-medium transition-colors ${
              status.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' :
              status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100 shadow-sm shadow-green-100' :
              status.type === 'warning' ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' :
              'bg-blue-50 text-blue-700 border border-blue-100'
            }`}>
              {status.text}
            </div>
          )}

          <div className="text-center text-sm text-gray-500 mt-2">
            Registered Users: <strong>{usersCount}</strong>
          </div>
        </div>
      </Card>
    </div>
  );
}
