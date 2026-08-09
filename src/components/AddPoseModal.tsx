import React, { useState } from 'react';
import { X, Search, Plus, Sparkles } from 'lucide-react';
import { Pose } from '../types';
import stretchesData from '../data/stretches.json';

interface AddPoseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPose: (pose: Pose) => void;
}

export const AddPoseModal: React.FC<AddPoseModalProps> = ({ isOpen, onClose, onAddPose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const poses = stretchesData as Pose[];
  const categories = ['All', ...Array.from(new Set(poses.map((p) => p.category)))];

  const filteredPoses = poses.filter((pose) => {
    const matchesSearch =
      pose.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pose.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pose.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || pose.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600" /> Stretch Library
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Choose a pose to append to your workout
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls: Search & Category Filter */}
        <div className="px-6 py-3 border-b border-slate-100 space-y-3 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search poses by name or target area..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Pose Cards List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {filteredPoses.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">
              No poses matching &quot;{searchTerm}&quot; found.
            </div>
          ) : (
            filteredPoses.map((pose) => (
              <div
                key={pose.id}
                className="group flex items-center justify-between p-3.5 bg-slate-50/70 hover:bg-brand-50/60 border border-slate-200/80 hover:border-brand-300 rounded-2xl transition-all cursor-pointer"
                onClick={() => {
                  onAddPose(pose);
                  onClose();
                }}
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-14 h-14 rounded-xl bg-white p-1 border border-slate-200/60 flex items-center justify-center shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                    <img
                      src={pose.imagePath}
                      alt={pose.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-md bg-brand-100 text-brand-800 mb-1">
                      {pose.category}
                    </span>
                    <h3 className="font-semibold text-sm text-slate-800 leading-tight">
                      {pose.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {pose.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddPose(pose);
                    onClose();
                  }}
                  className="p-2 bg-brand-600 group-hover:bg-brand-700 text-white rounded-xl shadow-sm opacity-90 group-hover:opacity-100 transition-all shrink-0 ml-3"
                  title="Add to Workout"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
