// Keypoints based on MediaPipe Face Mesh 468 landmarks

// Helper to get Euclidean distance between two points
export const getDistance = (p1: any, p2: any) => {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
};

// Calculate Eye Aspect Ratio (EAR)
// EAR = (|p2-p6| + |p3-p5|) / (2 * |p1-p4|)
export const calculateEAR = (landmarks: any[], isLeft: boolean = true) => {
  // Indices for Left Eye (33, 160, 158, 133, 153, 144)
  // Indices for Right Eye (362, 385, 387, 263, 373, 380)
  const indices = isLeft ? [33, 160, 158, 133, 153, 144] : [362, 385, 387, 263, 373, 380];
  
  const p1 = landmarks[indices[0]];
  const p2 = landmarks[indices[1]];
  const p3 = landmarks[indices[2]];
  const p4 = landmarks[indices[3]];
  const p5 = landmarks[indices[4]];
  const p6 = landmarks[indices[5]];

  const dist1 = getDistance(p2, p6);
  const dist2 = getDistance(p3, p5);
  const dist3 = getDistance(p1, p4);

  return (dist1 + dist2) / (2.0 * dist3);
};

// Calculate Mouth Aspect Ratio (MAR)
export const calculateMAR = (landmarks: any[]) => {
  // Indices for lips inner: 
  // Top: 13, Bottom: 14, Left: 78, Right: 308 (Simple 4 point check often sufficient for open/close)
  // Let's use more detailed:
  // p1: 78, p2: 81, p3: 13, p4: 311, p5: 308, p6: 402, p7: 14, p8: 178
  // Simplified vertical vs horizontal
  const top = landmarks[13];
  const bottom = landmarks[14];
  const left = landmarks[61]; // Corner
  const right = landmarks[291]; // Corner

  const verticalDist = getDistance(top, bottom);
  const horizontalDist = getDistance(left, right);

  return verticalDist / horizontalDist;
};

// Estimate Head Pose (Yaw - Left/Right)
// We compare the distance of the nose tip (1) to the left cheek (234) vs right cheek (454)
export const calculateYawRatio = (landmarks: any[]) => {
  const nose = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];

  const distToLeft = getDistance(nose, leftCheek);
  const distToRight = getDistance(nose, rightCheek);

  // If looking straight, ratio is ~1.
  // If looking left (user's left), nose moves left, distToLeft decreases. Ratio < 1.
  // If looking right, ratio > 1.
  return distToLeft / (distToRight + 0.0001); 
};

// Estimate Head Pitch (Nod - Up/Down)
// Compare distance from nose (1) to eye center line vs nose to chin (152)
export const calculatePitchRatio = (landmarks: any[]) => {
  const nose = landmarks[1];
  const chin = landmarks[152];
  const midEye = {
    x: (landmarks[33].x + landmarks[263].x) / 2,
    y: (landmarks[33].y + landmarks[263].y) / 2,
  };

  const noseToMidEye = getDistance(nose, midEye);
  const noseToChin = getDistance(nose, chin);

  // Looking UP: Nose gets closer to eyes (ratio decreases)
  // Looking DOWN: Nose gets closer to chin (ratio increases)
  return noseToMidEye / (noseToChin + 0.0001);
};

/**
 * Checks if key face landmarks are within a central circle.
 * Canvas dimensions are needed to convert normalized coordinates.
 */
export const isFaceInCircle = (landmarks: any[], width: number, height: number, radius: number) => {
  const centerX = width / 2;
  const centerY = height / 2;

  // Key extremities: Top(10), Bottom(152), LeftCheek(234), RightCheek(454)
  const pointsToCheck = [10, 152, 234, 454];

  for (const idx of pointsToCheck) {
    const p = landmarks[idx];
    // Convert normalized (0-1) to pixel coordinates
    const px = p.x * width;
    const py = p.y * height;

    const dist = Math.sqrt(Math.pow(px - centerX, 2) + Math.pow(py - centerY, 2));
    
    // If any point is outside the radius, return false
    if (dist > radius) {
      return false;
    }
  }
  return true;
};