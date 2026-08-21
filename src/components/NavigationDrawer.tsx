import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Pin, 
  Clock, 
  Archive, 
  Trash2, 
  Tag as TagIcon, 
  Settings, 
  Plus, 
  BookOpen, 
  Layers,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { Tag, ViewMode } from '../types/note';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: ViewMode;
  onSelectView: (view: ViewMode, tag?: string) => void;
  selectedTag?: string;
  tags: Tag[];
  onOpenTagManager: () => void;
  onOpenSettings: () => void;
  onOpenOnboarding: () => void;
  counts: {
    all: number;
    pinned: number;
    recent: number;
    archive: number;
    trash: number;
  };
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  onClose,
  currentView,
  onSelectView,
  selectedTag,
  tags,
  onOpenTagManager,
  onOpenSettings,
  onOpenOnboarding,
  counts,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div id="noteflow_drawer_root" className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Drawer content */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-[#1A1D26] text-gray-800 dark:text-gray-200 flex flex-col shadow-2xl z-10 select-none overflow-y-auto border-r border-gray-200/80 dark:border-gray-800/80"
          >
            {/* App Brand Header */}
            <div className="p-6 mb-1 flex items-center gap-3.5 border-b border-gray-100 dark:border-gray-800">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-[#111318] border border-gray-200 dark:border-gray-800 flex items-center justify-center shadow-md overflow-hidden shrink-0">
                <img
                  src="/logo.png"
                  alt="NoteFlow logo"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <div>
                <h1 className="font-bold text-xl tracking-tight text-gray-900 dark:text-white flex items-center gap-1.5">
                  NoteFlow
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Geometric Balance Edition</p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="p-4 space-y-1.5 flex-1">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-3 py-1">
                Overview
              </div>

              <button
                id="drawer_nav_all"
                onClick={() => {
                  onSelectView('all');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                  currentView === 'all' && !selectedTag
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>All Notes</span>
                </div>
                <span className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                  {counts.all}
                </span>
              </button>

              <button
                id="drawer_nav_pinned"
                onClick={() => {
                  onSelectView('pinned');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                  currentView === 'pinned'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Pin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Pinned</span>
                </div>
                <span className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                  {counts.pinned}
                </span>
              </button>

              <button
                id="drawer_nav_recent"
                onClick={() => {
                  onSelectView('recent');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                  currentView === 'recent'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Recent</span>
                </div>
                <span className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                  {counts.recent}
                </span>
              </button>

              <div className="pt-5 pb-1">
                <div className="flex items-center justify-between px-3 py-1">
                  <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                    Tags
                  </span>
                  <button
                    id="drawer_add_tag_btn"
                    onClick={() => {
                      onClose();
                      onOpenTagManager();
                    }}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5 font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Manage
                  </button>
                </div>
              </div>

              {tags.map((tag) => {
                const isSelected = currentView === 'tag' && selectedTag === tag.name;
                return (
                  <button
                    key={tag.id}
                    id={`drawer_tag_${tag.name}`}
                    onClick={() => {
                      onSelectView('tag', tag.name);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-gray-400">#</span>
                      <span>{tag.name}</span>
                    </div>
                  </button>
                );
              })}

              <div className="pt-5 pb-1">
                <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-3 py-1">
                  Archive & Trash
                </div>
              </div>

              <button
                id="drawer_nav_archive"
                onClick={() => {
                  onSelectView('archive');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                  currentView === 'archive'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Archive className="w-5 h-5 text-gray-500" />
                  <span>Archive</span>
                </div>
                <span className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                  {counts.archive}
                </span>
              </button>

              <button
                id="drawer_nav_trash"
                onClick={() => {
                  onSelectView('trash');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                  currentView === 'trash'
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-rose-500" />
                  <span>Trash</span>
                </div>
                <span className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                  {counts.trash}
                </span>
              </button>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 space-y-1">
              <button
                id="drawer_onboarding_btn"
                onClick={() => {
                  onClose();
                  onOpenOnboarding();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
              >
                <Sparkles className="w-5 h-5 text-indigo-500" />
                <span>Feature Tour</span>
              </button>

              <button
                id="drawer_settings_btn"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
              >
                <Settings className="w-5 h-5 text-gray-500" />
                <span>Settings</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
