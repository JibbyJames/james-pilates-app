export interface Pose {
  id: string;
  name: string;
  category: string;
  description: string;
  defaultDuration: number; // in seconds
  imagePath: string;
}

export interface WorkoutItem {
  id: string; // unique instance ID for this routine item
  poseId: string;
  pose: Pose;
  duration: number; // custom or default duration in seconds
}

export interface Routine {
  id: string;
  name: string;
  description?: string;
  items: WorkoutItem[];
  defaultPoseDuration: number;
  restDuration: number;
  createdAt: number;
  updatedAt: number;
}

export type PlayerMode = 'pose' | 'rest';
export type PlayerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}
