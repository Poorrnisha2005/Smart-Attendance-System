import React, { useState, useEffect, useRef } from 'react';
import { CameraView } from '../components/CameraView';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { loadModels, detectFace, createFaceMatcher } from '../services/faceApi';
import { saveUser, getAllUsers } from '../services/db';

export function RegisterFace() {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [userName, setUserName] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [isLoading, setIsLoading] = useState(false);
  
  const cameraRef = useRef(null);

  useEffect(() => {
    async function init() {
      try {
        await loadModels();
        setIsModelLoaded(true);
      } catch (err) {
        console.error(err);
        setStatus({ type: 'error', text: 'Failed to load face recognition models.' });
      }
    }
    init();
  }, []);

  const handleCapture = async () => {
    if (!userName.trim()) {
      setStatus({ type: 'error', text: 'Please enter a name first.' });
      return;
    }
    
    setIsLoading(true);
    setStatus({ type: '', text: '' });

    try {
      const videoEl = cameraRef.current.getVideoElement();
      const detection = await detectFace(videoEl);

      if (!detection) {
        setStatus({ type: 'error', text: 'No face detected. Please face the camera clearly.' });
        setIsLoading(false);
        return;
      }

      const allUsers = await getAllUsers();

      // 1. Check for duplicate name
      const nameExists = allUsers.some(u => u.name.toLowerCase() === userName.trim().toLowerCase());
      if (nameExists) {
        setStatus({ type: 'error', text: `The name "${userName.trim()}" is already registered.` });
        setIsLoading(false);
        return;
      }

      // 2. Check for duplicate face match
      if (allUsers.length > 0) {
        const matcher = createFaceMatcher(allUsers);
        if (matcher) {
          const match = matcher.findBestMatch(detection.descriptor);
          if (match.label !== 'unknown') {
            const matchedUser = allUsers.find(u => u.id === match.label);
            setStatus({ type: 'error', text: `This face is already safely registered to "${matchedUser?.name || 'another user'}".` });
            setIsLoading(false);
            return;
          }
        }
      }

      // We use a simple timestamp as userId
      const userId = `user_${Date.now()}`;
      
      // Save descriptor as plain array
      const descriptorArray = Array.from(detection.descriptor);
      await saveUser(userId, userName.trim(), descriptorArray);
      
      setStatus({ type: 'success', text: `Successfully registered ${userName}!` });
      setUserName('');
      
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', text: 'An error occurred during registration.' });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto w-full pt-4">
      <Card>
        <CardHeader 
          title="Register New Face" 
          description="Position your face clearly in the camera frame to register."
        />
        
        <div className="space-y-6">
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-gray-100 ring-1 ring-gray-200">
            <CameraView 
              ref={cameraRef}
              onVideoReady={() => setCameraReady(true)}
              className="w-full h-full"
            />
            {!isModelLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm text-white">
                Loading AI Models...
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Input 
              label="User Name" 
              placeholder="e.g. John Doe"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              disabled={isLoading || !isModelLoaded || !cameraReady}
            />
            
            <Button 
              className="w-full" 
              onClick={handleCapture}
              disabled={!userName.trim() || !isModelLoaded || !cameraReady}
              isLoading={isLoading}
            >
              Capture & Register Face
            </Button>
          </div>

          {status.text && (
            <div className={`p-4 rounded-lg text-sm font-medium ${
              status.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
            }`}>
              {status.text}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
