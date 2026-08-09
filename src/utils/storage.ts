import { Routine, WorkoutItem } from '../types';
import stretchesData from '../data/stretches.json';

const STORAGE_KEYS = {
  ACTIVE_ROUTINE: 'jibby_pilates_active_routine',
  SAVED_ROUTINES: 'jibby_pilates_saved_routines',
};

// Create a default initial routine using all core poses
export const getDefaultRoutine = (): Routine => {
  const items: WorkoutItem[] = stretchesData.map((pose, index) => ({
    id: `item-${index + 1}-${Date.now()}`,
    poseId: pose.id,
    pose,
    duration: pose.defaultDuration || 45,
  }));

  return {
    id: 'default-full-body',
    name: 'Full Body Mobility & Stretch',
    description: 'Complete 9-pose routine to mobilize spine, hips, glutes, and shoulders.',
    items,
    defaultPoseDuration: 45,
    restDuration: 10,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
};

export const loadActiveRoutine = (): Routine => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_ROUTINE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load active routine from LocalStorage', e);
  }
  return getDefaultRoutine();
};

export const saveActiveRoutine = (routine: Routine): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ROUTINE, JSON.stringify(routine));
  } catch (e) {
    console.warn('Failed to save active routine to LocalStorage', e);
  }
};

export const loadSavedRoutines = (): Routine[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SAVED_ROUTINES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Failed to load saved routines', e);
  }
  return [getDefaultRoutine()];
};

export const saveRoutineToStorage = (routine: Routine): Routine[] => {
  const currentSaved = loadSavedRoutines();
  const existingIndex = currentSaved.findIndex((r) => r.id === routine.id);
  
  let updated: Routine[];
  if (existingIndex >= 0) {
    updated = [...currentSaved];
    updated[existingIndex] = { ...routine, updatedAt: Date.now() };
  } else {
    updated = [{ ...routine, updatedAt: Date.now() }, ...currentSaved];
  }

  try {
    localStorage.setItem(STORAGE_KEYS.SAVED_ROUTINES, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to save routine', e);
  }
  return updated;
};

export const deleteRoutineFromStorage = (routineId: string): Routine[] => {
  const currentSaved = loadSavedRoutines();
  const filtered = currentSaved.filter((r) => r.id !== routineId);
  try {
    localStorage.setItem(STORAGE_KEYS.SAVED_ROUTINES, JSON.stringify(filtered));
  } catch (e) {
    console.warn('Failed to delete routine', e);
  }
  return filtered;
};
