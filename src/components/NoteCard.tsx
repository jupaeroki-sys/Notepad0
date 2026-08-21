import React from 'react';
import { Pin, CheckSquare, MoreVertical, Archive, Trash2, Copy, Share2, RotateCcw, AlertTriangle } from 'lucide-react';
import { Note } from '../types/note';
import { formatNoteDate } from '../utils/date';

interface NoteCardProps {
  note: Note;
  layout: 'grid' | 'list';
  onOpen: (note: Note) => void;
  onTogglePin: (id: string, e: React.MouseEvent) => void;
  onToggleArchive: (id: string, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onRestore?: (id: string, e: React.MouseEvent) => void;
  onDuplicate?: (id: string, e: React.MouseEvent) => void;
  onShare?: (note: Note, e: React.MouseEvent) => void;
  isTrashView?: boolean;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  layout,
  onOpen,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onRestore,
  onDuplicate,
  onShare,
  isTrashView,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close context menu on outside click
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const getColorClass = (color?: string) => {
    switch (color) {
      case 'indigo':
        return 'note-color-indigo';
      case 'emerald':
        return 'note-color-emerald';
      case 'amber':
        return 'note-color-amber';
      case 'rose':
        return 'note-color-rose';
      case 'sky':
        return 'note-color-sky';
      case 'purple':
        return 'note-color-purple';
      default:
        return 'note-color-default';
    }
  };

  const checklistItems = note.checklistItems || [];
  const completedCount = checklistItems.filter((i) => i.isCompleted).length;
  const totalChecklist = checklistItems.length;

  return (
    <div
      id={`note_card_${note.id}`}
      onClick={() => !isTrashView && onOpen(note)}
      className={`group relative rounded-[28px] sm:rounded-[32px] border transition-all duration-200 select-none shadow-xs hover:shadow-md ${
        isTrashView ? 'cursor-default' : 'cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-700/60 active:scale-[0.99]'
      } ${getColorClass(note.color)} ${
        layout === 'list'
          ? 'p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'
          : 'p-5 sm:p-6 flex flex-col justify-between h-full min-h-[160px]'
      }`}
    >
      <div className="flex-1 min-w-0">
        {/* Top Bar inside Card: Title + Pin Badge / Menu */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-white leading-snug truncate pr-2">
            {note.title || 'Untitled Note'}
          </h3>

          <div className="flex items-center gap-1 shrink-0 -mr-2 -mt-2" onClick={(e) => e.stopPropagation()}>
            {!isTrashView && (
              <button
                id={`note_pin_btn_${note.id}`}
                onClick={(e) => onTogglePin(note.id, e)}
                className={`p-2 rounded-xl transition-all ${
                  note.isPinned
                    ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60'
                    : 'text-gray-400 opacity-0 group-hover:opacity-100 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                title={note.isPinned ? 'Unpin note' : 'Pin note'}
              >
                <Pin className={`w-4 h-4 ${note.isPinned ? 'fill-indigo-600 text-indigo-600' : ''}`} />
              </button>
            )}

            {/* Context Menu Trigger */}
            <div className="relative" ref={menuRef}>
              <button
                id={`note_menu_btn_${note.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(!menuOpen);
                }}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                title="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {/* Popup Dropdown */}
              {menuOpen && (
                <div 
                  id={`note_menu_dropdown_${note.id}`}
                  className="absolute right-0 top-full mt-1.5 w-48 bg-white dark:bg-[#1A1D26] rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 py-1.5 z-20 text-xs font-semibold text-gray-700 dark:text-gray-200 animate-in fade-in zoom-in-95 duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isTrashView ? (
                    <>
                      <button
                        id={`note_menu_restore_${note.id}`}
                        onClick={(e) => {
                          setMenuOpen(false);
                          onRestore?.(note.id, e);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Restore Note</span>
                      </button>

                      <button
                        id={`note_menu_perm_delete_${note.id}`}
                        onClick={(e) => {
                          setMenuOpen(false);
                          onDelete(note.id, e);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center gap-2.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Forever</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        id={`note_menu_pin_${note.id}`}
                        onClick={(e) => {
                          setMenuOpen(false);
                          onTogglePin(note.id, e);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 flex items-center gap-2.5"
                      >
                        <Pin className="w-4 h-4 text-indigo-600" />
                        <span>{note.isPinned ? 'Unpin' : 'Pin to Top'}</span>
                      </button>

                      <button
                        id={`note_menu_archive_${note.id}`}
                        onClick={(e) => {
                          setMenuOpen(false);
                          onToggleArchive(note.id, e);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 flex items-center gap-2.5"
                      >
                        <Archive className="w-4 h-4 text-gray-500" />
                        <span>{note.isArchived ? 'Unarchive' : 'Archive'}</span>
                      </button>

                      {onDuplicate && (
                        <button
                          id={`note_menu_duplicate_${note.id}`}
                          onClick={(e) => {
                            setMenuOpen(false);
                            onDuplicate(note.id, e);
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 flex items-center gap-2.5"
                        >
                          <Copy className="w-4 h-4 text-gray-500" />
                          <span>Duplicate</span>
                        </button>
                      )}

                      {onShare && (
                        <button
                          id={`note_menu_share_${note.id}`}
                          onClick={(e) => {
                            setMenuOpen(false);
                            onShare(note, e);
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 flex items-center gap-2.5"
                        >
                          <Share2 className="w-4 h-4 text-gray-500" />
                          <span>Share Note</span>
                        </button>
                      )}

                      <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

                      <button
                        id={`note_menu_delete_${note.id}`}
                        onClick={(e) => {
                          setMenuOpen(false);
                          onDelete(note.id, e);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center gap-2.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Move to Trash</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Preview */}
        {note.type === 'checklist' && totalChecklist > 0 ? (
          <div className="space-y-2 mb-4">
            {checklistItems.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-300">
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center text-[10px] shrink-0 transition-all ${
                    item.isCompleted
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {item.isCompleted ? '✓' : ''}
                </div>
                <span className={`truncate text-xs ${item.isCompleted ? 'line-through opacity-50 text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>
                  {item.text || 'Empty task'}
                </span>
              </div>
            ))}
            {totalChecklist > 3 && (
              <p className="text-[11px] text-gray-400 font-medium pt-0.5">
                +{totalChecklist - 3} more ({completedCount}/{totalChecklist} completed)
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed">
            {note.content || <span className="italic text-gray-400">Empty note</span>}
          </p>
        )}
      </div>

      {/* Card Footer: Geometric Tags & Timestamp */}
      <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400 dark:text-gray-500 border-t border-gray-100 dark:border-gray-800/80 mt-auto">
        <div className="flex flex-wrap items-center gap-1.5">
          {note.tags && note.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-md uppercase tracking-wider"
            >
              {tag}
            </span>
          ))}
          {note.tags && note.tags.length > 2 && (
            <span className="text-[10px] text-gray-400 font-bold">+{note.tags.length - 2}</span>
          )}
        </div>

        <span className="text-[11px] text-gray-400 font-medium shrink-0">{formatNoteDate(note.updatedAt)}</span>
      </div>
    </div>
  );
};
