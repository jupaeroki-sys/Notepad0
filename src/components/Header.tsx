import React from 'react';
import { Menu, Search, LayoutGrid, List, Settings, Trash2, Tag as TagIcon, X } from 'lucide-react';
import { DisplayLayout, Tag, ViewMode } from '../types/note';

interface HeaderProps {
  currentView: ViewMode;
  selectedTag?: string;
  displayLayout: DisplayLayout;
  onToggleLayout: () => void;
  onOpenDrawer: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onClearTagFilter?: () => void;
  totalNotesCount: number;
  tags: Tag[];
  onSelectTag: (tag: string) => void;
  onEmptyTrash?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  selectedTag,
  displayLayout,
  onToggleLayout,
  onOpenDrawer,
  onOpenSearch,
  onOpenSettings,
  onClearTagFilter,
  totalNotesCount,
  tags,
  onSelectTag,
  onEmptyTrash,
}) => {
  const getTitle = () => {
    if (selectedTag) return `#${selectedTag}`;
    switch (currentView) {
      case 'pinned':
        return 'Pinned Notes';
      case 'recent':
        return 'Recent Notes';
      case 'archive':
        return 'Archive';
      case 'trash':
        return 'Trash';
      default:
        return 'All Notes';
    }
  };

  return (
    <header 
      id="noteflow_header"
      className="sticky top-0 z-30 bg-[#F3F4F6]/90 dark:bg-[#111318]/90 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-800/80 transition-colors"
    >
      {/* Top App Bar with Geometric Balance */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        {/* Left: Navigation Menu button & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            id="header_menu_btn"
            onClick={onOpenDrawer}
            className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:border-indigo-300 transition-all active:scale-95"
            aria-label="Open Navigation Drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="NoteFlow"
              className="w-9 h-9 rounded-xl object-contain shrink-0 bg-gray-100 dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 p-0.5"
            />
            <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white truncate flex items-center gap-2">
              <span>{getTitle()}</span>
              {selectedTag && onClearTagFilter && (
                <button
                  id="header_clear_tag_btn"
                  onClick={onClearTagFilter}
                  className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400"
                  title="Clear tag filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </h1>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold bg-gray-200/80 dark:bg-gray-800 px-2.5 py-0.5 rounded-full">
              {totalNotesCount} {totalNotesCount === 1 ? 'Note' : 'Notes'}
            </span>
          </div>
        </div>

        {/* Right: Actions (Search, Layout Toggle, Trash Empty / Settings) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            id="header_search_btn"
            onClick={onOpenSearch}
            className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-all active:scale-95"
            aria-label="Search notes"
            title="Search notes"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            id="header_layout_toggle_btn"
            onClick={onToggleLayout}
            className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-all active:scale-95"
            aria-label={displayLayout === 'grid' ? 'Switch to List view' : 'Switch to Grid view'}
            title={displayLayout === 'grid' ? 'Switch to List view' : 'Switch to Grid view'}
          >
            {displayLayout === 'grid' ? (
              <List className="w-5 h-5" />
            ) : (
              <LayoutGrid className="w-5 h-5" />
            )}
          </button>

          {currentView === 'trash' && totalNotesCount > 0 ? (
            <button
              id="header_empty_trash_btn"
              onClick={onEmptyTrash}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-2xl border border-rose-200 dark:border-rose-900/60 hover:bg-rose-100 transition-colors active:scale-95 shadow-2xs"
              title="Empty Trash"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Empty</span>
            </button>
          ) : (
            <button
              id="header_settings_btn"
              onClick={onOpenSettings}
              className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-all active:scale-95"
              aria-label="Open Settings"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Tag Filter Chips (Scrollable) */}
      {currentView !== 'trash' && tags.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar select-none">
          <button
            id="filter_chip_all"
            onClick={() => onClearTagFilter?.()}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border ${
              !selectedTag
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                : 'bg-white dark:bg-[#1A1D26] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            All Notes
          </button>
          {tags.map((tag) => {
            const isSelected = selectedTag?.toLowerCase() === tag.name.toLowerCase();
            return (
              <button
                key={tag.id}
                id={`filter_chip_${tag.name}`}
                onClick={() => onSelectTag(tag.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                    : 'bg-white dark:bg-[#1A1D26] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-indigo-300 hover:text-indigo-600'
                }`}
              >
                <span className="text-gray-400 group-hover:text-indigo-500 font-normal">#</span>
                <span>{tag.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
