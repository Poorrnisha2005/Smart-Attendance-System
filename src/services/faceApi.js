import * as faceapi from 'face-api.js';

export async function loadModels() {
  const MODEL_URL = '/models';
  // Load necessary models
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);
}

export async function detectFace(videoElement) {
  // Detects the single face using SSD Mobilenet V1
  const detection = await faceapi.detectSingleFace(videoElement)
    .withFaceLandmarks()
    .withFaceDescriptor();
  return detection;
}

export function createFaceMatcher(users) {
  if (!users || users.length === 0) return null;

  const labeledDescriptors = users.map(user => {
    // Descriptor is retrieved from DB as plain JS array, convert to Float32Array
    // We expect user.descriptor to be an array of numbers
    const descriptorArray = new Float32Array(Object.values(user.descriptor));
    // id is unique for face matcher to report back
    return new faceapi.LabeledFaceDescriptors(user.id, [descriptorArray]);
  });
  
  // 0.6 is maximum distance for a match (lower is stricter)
  return new faceapi.FaceMatcher(labeledDescriptors, 0.55);
}
