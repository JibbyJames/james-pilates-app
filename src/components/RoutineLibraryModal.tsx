import React, { useState } from 'react';
import { X, FolderHeart, Play, Trash2, Clock, Save } from 'lucide-react';
import { Routine } from '../types';
import { loadSavedRoutines, deleteRoutineFromStorage, saveRoutineToStorage } from '../utils/storage';

interface RoutineLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRoutine: Routine;
  onSelectRoutine: (routine: Routine) => void;
}

export const RoutineLibraryModal: React.FC<RoutineLibraryModalProps> = ({
  isOpen,
  onClose,
  currentRoutine,
  onSelectRoutine,
}) => {
  const [routines, setRoutines] = useState<Routine[]>(loadSavedRoutines());
  const [newRoutineName, setNewRoutineName] = useState('');
  const [isSavingCurrent, setIsSavingCurrent] = useState(false);

  if (!isOpen) return null;

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    const nameToUse = newRoutineName.trim() || currentRoutine.name || 'My Custom Workout';
    const routineToSave: Routine = {
      ...currentRoutine,
      id: `routine-${Date.now()}`,
      name: nameToUse,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updated = saveRoutineToStorage(routineToSave);
    setRoutines(updated);
    setIsSavingCurrent(false);
    setNewRoutineName('');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteRoutineFromStorage(id);
    setRoutines(updated);
  };

  const getTotalTimeSeconds = (routine: Routine) => {
    const totalPose = routine.items.reduce((sum, item) => sum + item.duration, 0);
    const totalRest = Math.max(0, (routine.items.length - 1) * routine.restDuration);
    return totalPose + totalRest;
  };

  const formatMinSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <FolderHeart className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-800">Saved Routines</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save Current Routine Button / Form */}
        <div className="px-6 py-3.5 border-b border-slate-100 bg-brand-50/50">
          {isSavingCurrent ? (
            <form onSubmit={handleSaveCurrent} className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Routine Name (e.g. Morning Flow)..."
                  value={newRoutineName}
                  onChange={(e) => setNewRoutineName(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-brand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsSavingCurrent(false)}
                  className="px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsSavingCurrent(true)}
              className="w-full flex items-center justify-center space-x-2 py-2 text-xs font-semibold text-brand-900 bg-white hover:bg-brand-100 border border-brand-200 rounded-xl shadow-sm transition-colors"
            >
              <Save className="w-4 h-4 text-brand-600" />
              <span>Save Current Routine Preset</span>
            </button>
          )}
        </div>

        {/* Routines List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {routines.map((routine) => {
            const isSelected = routine.id === currentRoutine.id;
            const totalDuration = getTotalTimeSeconds(routine);

            return (
              <div
                key={routine.id}
                onClick={() => {
                  onSelectRoutine(routine);
                  onClose();
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-brand-50 border-brand-400 ring-2 ring-brand-500/20'
                    : 'bg-slate-50/70 border-slate-200 hover:border-brand-300 hover:bg-slate-100/80'
                }`}
              >
                <div>
                  <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    {routine.name}
                    {isSelected && (
                      <span className="text-[10px] bg-brand-600 text-white font-semibold px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    )}
                  </h3>
                  <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {formatMinSec(totalDuration)}
                    </span>
                    <span>•</span>
                    <span>{routine.items.length} stretches</span>
                    <span>•</span>
                    <span>{routine.restDuration}s rest</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => {
                      onSelectRoutine(routine);
                      onClose();
                    }}
                    className="p-2 text-brand-700 bg-white hover:bg-brand-600 hover:text-white rounded-xl border border-brand-200 shadow-sm transition-all"
                    title="Load Routine"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                  {routines.length > 1 && (
                    <button
                      onClick={(e) => handleDelete(routine.id, e)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Delete Preset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
