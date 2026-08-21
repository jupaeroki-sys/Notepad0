import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Tag as TagIcon, CheckSquare, FileText, Pin, Clock } from 'lucide-react';
import { Note, Tag } from '../types/note';
import { formatNoteDate } from '../utils/date';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: Note[];
  tags: Tag[];
  onSelectNote: (note: Note) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  notes,
  tags,
  onSelectNote,
}) => {
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<'all' | 'standard' | 'checklist'>('all');
  const [onlyPinned, setOnlyPinned] = useState(false);

  // Active notes (excluding deleted)
  const activeNotes = useMemo(() => notes.filter((n) => !n.isDeleted), [notes]);

  const filteredResults = useMemo(() => {
    const q = query.toLowerCase().trim();

    return activeNotes.filter((note) => {
      // Type filter
      if (typeFilter !== 'all' && note.type !== typeFilter) return false;

      // Pinned filter
      if (onlyPinned && !note.isPinned) return false;

      // Tag filter
      if (selectedTag && !note.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())) {
        return false;
      }

      // Query filter
      if (!q) return true;

      const titleMatch = note.title.toLowerCase().includes(q);
      const contentMatch = note.content.toLowerCase().includes(q);
      const tagMatch = note.tags.some((t) => t.toLowerCase().includes(q));
      const checklistMatch = note.checklistItems?.some((c) => c.text.toLowerCase().includes(q));

      return titleMatch || contentMatch || tagMatch || checklistMatch;
    });
  }, [activeNotes, query, selectedTag, typeFilter, onlyPinned]);

  // Helper to highlight query inside text
  const renderHighlighted = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark
              key={i}
              className="bg-yellow-200 dark:bg-yellow-900/60 text-slate-900 dark:text-yellow-100 rounded-xs px-0.5"
            >
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  if (!isOpen) return null;

  return (
    <div id="noteflow_search_modal_root" className="fixed inset-0 z-50 flex flex-col bg-[#F3F4F6] dark:bg-[#111318] select-none">
      {/* Search Top Bar */}
      <div className="p-4 sm:p-6 border-b border-gray-200/80 dark:border-gray-800/80 bg-white/85 dark:bg-[#191c20]/85 backdrop-blur-md">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-gray-100 dark:bg-gray-800/70 border border-gray-200/60 dark:border-gray-700/60 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
            <Search className="w-5 h-5 text-gray-400 shrink-0" />
            <input
              id="search_modal_input"
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes, checklists, or tags..."
              className="flex-1 text-sm sm:text-base bg-transparent outline-hidden text-gray-900 dark:text-white placeholder:text-gray-400 font-medium"
            />
            {query && (
              <button
                id="search_modal_clear_btn"
                onClick={() => setQuery('')}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            id="search_modal_close_btn"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 shadow-2xs transition-all active:scale-95"
          >
            Close
          </button>
        </div>

        {/* Filter Pills */}
        <div className="max-w-3xl mx-auto flex items-center gap-2 pt-3.5 overflow-x-auto no-scrollbar">
          {/* Type filters */}
          <button
            id="search_filter_type_all"
            onClick={() => setTypeFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              typeFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200/60 dark:border-gray-700'
            }`}
          >
            All Types
          </button>

          <button
            id="search_filter_type_notes"
            onClick={() => setTypeFilter('standard')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all ${
              typeFilter === 'standard'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200/60 dark:border-gray-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Notes</span>
          </button>

          <button
            id="search_filter_type_checklists"
            onClick={() => setTypeFilter('checklist')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all ${
              typeFilter === 'checklist'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200/60 dark:border-gray-700'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Checklists</span>
          </button>

          {/* Pinned toggle */}
          <button
            id="search_filter_pinned"
            onClick={() => setOnlyPinned(!onlyPinned)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all ${
              onlyPinned
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200/60 dark:border-gray-700'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            <span>Pinned</span>
          </button>

          {/* Tags */}
          {tags.map((tag) => {
            const isSelected = selectedTag?.toLowerCase() === tag.name.toLowerCase();
            return (
              <button
                key={tag.id}
                id={`search_filter_tag_${tag.name}`}
                onClick={() => setSelectedTag(isSelected ? null : tag.name)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider shrink-0 flex items-center gap-1 transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/60'
                }`}
              >
                <span>#{tag.name}</span>
                {isSelected && <X className="w-3 h-3 ml-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Results List */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-3xl w-full mx-auto">
        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 mb-4 px-1 font-semibold">
          <span>{filteredResults.length} matching results</span>
        </div>

        {filteredResults.length === 0 ? (
          <div className="text-center py-16 space-y-2">
            <Search className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-700" />
            <p className="text-sm font-bold text-gray-600 dark:text-gray-400">No matching notes found</p>
            <p className="text-xs text-gray-400">Try searching for keywords in title, body, or tags</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredResults.map((note) => (
              <div
                key={note.id}
                id={`search_result_item_${note.id}`}
                onClick={() => {
                  onSelectNote(note);
                  onClose();
                }}
                className="p-5 rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    {note.type === 'checklist' ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                    )}
                    <h4 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white truncate tracking-tight">
                      {renderHighlighted(note.title || 'Untitled Note', query)}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-xs text-gray-400 font-medium">
                    {note.isPinned && <Pin className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />}
                    <span>{formatNoteDate(note.updatedAt)}</span>
                  </div>
                </div>

                {/* Content snippet */}
                {note.type === 'checklist' ? (
                  <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1 my-2 font-medium">
                    {note.checklistItems?.slice(0, 2).map((item) => (
                      <div key={item.id} className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400">•</span>
                        <span className="truncate">{renderHighlighted(item.text, query)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 line-clamp-2 leading-relaxed font-normal">
                    {renderHighlighted(note.content, query)}
                  </p>
                )}

                {/* Tag pills */}
                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {note.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/60"
                      >
                        #{renderHighlighted(t, query)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
