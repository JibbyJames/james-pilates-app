import React, { useState } from 'react';
import {
  Play,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Clock,
  Sparkles,
  RotateCcw,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Routine, WorkoutItem, Pose } from '../types';
import { AddPoseModal } from './AddPoseModal';

interface WorkoutBuilderProps {
  routine: Routine;
  onUpdateRoutine: (updated: Routine) => void;
  onStartWorkout: () => void;
  onResetToDefault: () => void;
}

export const WorkoutBuilder: React.FC<WorkoutBuilderProps> = ({
  routine,
  onUpdateRoutine,
  onStartWorkout,
  onResetToDefault,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Global duration adjustment across all items
  const handleApplyGlobalDuration = (newPoseDuration: number) => {
    const updatedItems = routine.items.map((item) => ({
      ...item,
      duration: newPoseDuration,
    }));
    onUpdateRoutine({
      ...routine,
      defaultPoseDuration: newPoseDuration,
      items: updatedItems,
      updatedAt: Date.now(),
    });
  };

  const handleUpdateRestDuration = (newRestDuration: number) => {
    onUpdateRoutine({
      ...routine,
      restDuration: Math.max(0, newRestDuration),
      updatedAt: Date.now(),
    });
  };

  // Reordering items
  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...routine.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    onUpdateRoutine({
      ...routine,
      items: newItems,
      updatedAt: Date.now(),
    });
  };

  // Delete item
  const deleteItem = (id: string) => {
    const filtered = routine.items.filter((item) => item.id !== id);
    onUpdateRoutine({
      ...routine,
      items: filtered,
      updatedAt: Date.now(),
    });
  };

  // Item custom duration update
  const updateItemDuration = (id: string, duration: number) => {
    const safeDuration = Math.max(5, duration);
    const updated = routine.items.map((item) =>
      item.id === id ? { ...item, duration: safeDuration } : item
    );
    onUpdateRoutine({
      ...routine,
      items: updated,
      updatedAt: Date.now(),
    });
  };

  // Add pose from library
  const handleAddPose = (pose: Pose) => {
    const newItem: WorkoutItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      poseId: pose.id,
      pose,
      duration: routine.defaultPoseDuration || pose.defaultDuration || 45,
    };
    onUpdateRoutine({
      ...routine,
      items: [...routine.items, newItem],
      updatedAt: Date.now(),
    });
  };

  // Calculate totals
  const totalPoseTime = routine.items.reduce((sum, item) => sum + item.duration, 0);
  const totalRestTime = Math.max(0, (routine.items.length - 1) * routine.restDuration);
  const totalWorkoutTime = totalPoseTime + totalRestTime;

  const formatMinSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m === 0) return `${s}s`;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Top Title & Summary Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-100">
              Workout Routine
            </span>
            <input
              type="text"
              value={routine.name}
              onChange={(e) => onUpdateRoutine({ ...routine, name: e.target.value })}
              className="text-xl font-bold text-slate-800 mt-2 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-brand-500 focus:outline-none transition-colors w-full"
              placeholder="Name your workout routine..."
            />
          </div>

          <button
            onClick={onResetToDefault}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors shrink-0"
            title="Reset to 9 Core Poses Default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Global Timing Settings Bar */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          {/* Global Pose Duration */}
          <div className="bg-slate-50/80 p-3 rounded-2xl border border-slate-200/60">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-1">
              <span>Pose Duration</span>
              <Clock className="w-3.5 h-3.5 text-brand-600" />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={routine.defaultPoseDuration}
                onChange={(e) => handleApplyGlobalDuration(Number(e.target.value))}
                className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value={15}>15s (Quick)</option>
                <option value={30}>30s (Standard)</option>
                <option value={45}>45s (Deep)</option>
                <option value={60}>60s (Restorative)</option>
                <option value={90}>90s (Long Hold)</option>
              </select>
            </div>
          </div>

          {/* Rest Duration */}
          <div className="bg-slate-50/80 p-3 rounded-2xl border border-slate-200/60">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-1">
              <span>Rest Between</span>
              <Sliders className="w-3.5 h-3.5 text-brand-600" />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={routine.restDuration}
                onChange={(e) => handleUpdateRestDuration(Number(e.target.value))}
                className="w-full text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value={0}>0s (No Rest)</option>
                <option value={5}>5s (Quick Transition)</option>
                <option value={10}>10s (Recommended)</option>
                <option value={15}>15s (Calm)</option>
                <option value={20}>20s (Extended)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Total Workout Metadata */}
        <div className="flex items-center justify-between pt-2 text-xs font-semibold text-slate-600 border-t border-slate-100">
          <div className="flex items-center space-x-3">
            <span>{routine.items.length} Stretches</span>
            <span>•</span>
            <span>Rest: {routine.restDuration}s</span>
          </div>
          <div className="text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200/60">
            Total: {formatMinSec(totalWorkoutTime)}
          </div>
        </div>
      </div>

      {/* Pose Sequence Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
            Stretch Sequence
          </h2>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-1.5 text-xs font-bold text-brand-700 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-xl border border-brand-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stretch</span>
          </button>
        </div>

        {routine.items.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-slate-200">
            <Sparkles className="w-8 h-8 text-brand-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">Your routine is empty</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Add stretches from the library to design your custom flow.
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
            >
              Add First Stretch
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {routine.items.map((item, idx) => {
              const isEditing = editingItemId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100/90 hover:border-brand-200 transition-all flex flex-col space-y-2"
                >
                  <div className="flex items-center justify-between">
                    {/* Left thumbnail & info */}
                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-bold text-slate-400 w-5 text-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="w-12 h-12 rounded-xl bg-slate-50 p-1 border border-slate-200/50 shrink-0 overflow-hidden">
                        <img
                          src={item.pose.imagePath}
                          alt={item.pose.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-800 leading-tight">
                          {item.pose.name}
                        </h3>
                        <span className="text-[10px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md mt-1 inline-block">
                          {item.pose.category}
                        </span>
                      </div>
                    </div>

                    {/* Right Duration & Controls */}
                    <div className="flex items-center space-x-2">
                      {/* Custom Duration Button / Input */}
                      <button
                        onClick={() => setEditingItemId(isEditing ? null : item.id)}
                        className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                          isEditing
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-brand-50 hover:border-brand-300'
                        }`}
                        title="Click to adjust pose duration"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.duration}s</span>
                      </button>

                      {/* Reorder Buttons */}
                      <div className="flex flex-col space-y-0.5">
                        <button
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, 'up')}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={idx === routine.items.length - 1}
                          onClick={() => moveItem(idx, 'down')}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors ml-1"
                        title="Remove pose"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Per-pose Custom Time Override Slider Drawer */}
                  {isEditing && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 mt-2 space-y-2 animate-fade-in">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                        <span>Custom Duration for this pose:</span>
                        <span className="font-bold text-brand-700">{item.duration} seconds</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => updateItemDuration(item.id, item.duration - 5)}
                          className="p-1 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <input
                          type="range"
                          min={10}
                          max={180}
                          step={5}
                          value={item.duration}
                          onChange={(e) => updateItemDuration(item.id, Number(e.target.value))}
                          className="w-full accent-brand-600"
                        />
                        <button
                          onClick={() => updateItemDuration(item.id, item.duration + 5)}
                          className="p-1 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => setEditingItemId(null)}
                          className="text-[11px] font-semibold text-brand-700 hover:underline"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Pose Trigger Button */}
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="w-full py-3.5 border-2 border-dashed border-brand-200 hover:border-brand-400 bg-white hover:bg-brand-50/50 rounded-2xl text-xs font-bold text-brand-800 flex items-center justify-center space-x-2 transition-all shadow-sm"
      >
        <Plus className="w-4 h-4 text-brand-600" />
        <span>Add Another Stretch Pose</span>
      </button>

      {/* Fixed Floating Primary Action Bar at Bottom */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-slate-200/80 z-20">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div className="text-left">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Ready to Practice
            </p>
            <p className="text-sm font-bold text-slate-800">
              {routine.items.length} Stretches ({formatMinSec(totalWorkoutTime)})
            </p>
          </div>

          <button
            disabled={routine.items.length === 0}
            onClick={onStartWorkout}
            className="flex-1 max-w-xs py-3.5 px-6 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 flex items-center justify-center space-x-2 transition-all active:scale-[0.98]"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Start Workout</span>
          </button>
        </div>
      </div>

      {/* Add Pose Modal */}
      <AddPoseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddPose={handleAddPose}
      />
    </div>
  );
};
