import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Pin, 
  CheckSquare, 
  FileText, 
  Trash2, 
  Archive, 
  Share2, 
  Copy, 
  Undo2, 
  Redo2, 
  Tag as TagIcon, 
  Palette, 
  Check, 
  Clock,
  MoreVertical,
  Plus
} from 'lucide-react';
import { ChecklistItem, Note, Tag } from '../types/note';
import { ChecklistEditor } from './ChecklistEditor';
import { formatFullDateTime } from '../utils/date';

interface NoteEditorProps {
  note: Note | null;
  onSave: (note: Partial<Note> & { title: string }) => Promise<Note>;
  onClose: () => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  allTags: Tag[];
  onAddNewTag: (tagName: string) => Promise<Tag>;
  fontSize: 'compact' | 'normal' | 'large';
}

const COLOR_OPTIONS = [
  { key: 'default', label: 'Default', bg: 'bg-slate-100 dark:bg-slate-800' },
  { key: 'indigo', label: 'Indigo', bg: 'bg-indigo-200 dark:bg-indigo-900' },
  { key: 'emerald', label: 'Emerald', bg: 'bg-emerald-200 dark:bg-emerald-900' },
  { key: 'amber', label: 'Amber', bg: 'bg-amber-200 dark:bg-amber-900' },
  { key: 'rose', label: 'Rose', bg: 'bg-rose-200 dark:bg-rose-900' },
  { key: 'sky', label: 'Sky', bg: 'bg-sky-200 dark:bg-sky-900' },
  { key: 'purple', label: 'Purple', bg: 'bg-purple-200 dark:bg-purple-900' },
];

export const NoteEditor: React.FC<NoteEditorProps> = ({
  note,
  onSave,
  onClose,
  onDelete,
  onTogglePin,
  onToggleArchive,
  allTags,
  onAddNewTag,
  fontSize,
}) => {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(note?.checklistItems || []);
  const [noteType, setNoteType] = useState<'standard' | 'checklist'>(note?.type || 'standard');
  const [isPinned, setIsPinned] = useState(note?.isPinned || false);
  const [isArchived, setIsArchived] = useState(note?.isArchived || false);
  const [tags, setTags] = useState<string[]>(note?.tags || []);
  const [color, setColor] = useState<string>(note?.color || 'default');
  
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  // Undo / Redo history stacks
  const [history, setHistory] = useState<{ title: string; content: string; items: ChecklistItem[] }[]>([
    { title: note?.title || '', content: note?.content || '', items: note?.checklistItems || [] },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentNoteIdRef = useRef<string | undefined>(note?.id);

  // Auto-save debounce logic
  const triggerAutoSave = () => {
    setSaveStatus('saving');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      const payload: Partial<Note> & { title: string } = {
        id: currentNoteIdRef.current,
        title: title || 'Untitled Note',
        content,
        checklistItems,
        type: noteType,
        isPinned,
        isArchived,
        tags,
        color,
      };

      const saved = await onSave(payload);
      currentNoteIdRef.current = saved.id;
      setSaveStatus('saved');
    }, 600);
  };

  // Push state to history
  const pushHistory = (newTitle: string, newContent: string, newItems: ChecklistItem[]) => {
    setHistory((prev) => {
      const next = prev.slice(0, historyIndex + 1);
      next.push({ title: newTitle, content: newContent, items: newItems });
      if (next.length > 30) next.shift();
      return next;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 29));
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const target = history[historyIndex - 1];
      setTitle(target.title);
      setContent(target.content);
      setChecklistItems(target.items);
      setHistoryIndex(historyIndex - 1);
      triggerAutoSave();
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const target = history[historyIndex + 1];
      setTitle(target.title);
      setContent(target.content);
      setChecklistItems(target.items);
      setHistoryIndex(historyIndex + 1);
      triggerAutoSave();
    }
  };

  const handleContentChange = (newVal: string) => {
    setContent(newVal);
    pushHistory(title, newVal, checklistItems);
    triggerAutoSave();
  };

  const handleTitleChange = (newVal: string) => {
    setTitle(newVal);
    pushHistory(newVal, content, checklistItems);
    triggerAutoSave();
  };

  const handleChecklistChange = (newItems: ChecklistItem[]) => {
    setChecklistItems(newItems);
    pushHistory(title, content, newItems);
    triggerAutoSave();
  };

  const handleTogglePinLocal = () => {
    const newVal = !isPinned;
    setIsPinned(newVal);
    if (note?.id) onTogglePin(note.id);
    triggerAutoSave();
  };

  const handleToggleArchiveLocal = () => {
    const newVal = !isArchived;
    setIsArchived(newVal);
    if (note?.id) onToggleArchive(note.id);
    triggerAutoSave();
  };

  const handleSelectColor = (newColor: string) => {
    setColor(newColor);
    setShowColorPicker(false);
    triggerAutoSave();
  };

  const handleToggleTag = (tagName: string) => {
    let nextTags: string[];
    if (tags.includes(tagName)) {
      nextTags = tags.filter((t) => t !== tagName);
    } else {
      nextTags = [...tags, tagName];
    }
    setTags(nextTags);
    triggerAutoSave();
  };

  const handleCreateNewTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    const added = await onAddNewTag(newTagInput.trim());
    if (!tags.includes(added.name)) {
      setTags([...tags, added.name]);
    }
    setNewTagInput('');
    triggerAutoSave();
  };

  const handleCopyNote = () => {
    const textToCopy = `${title}\n\n${
      noteType === 'checklist'
        ? checklistItems.map((i) => `[${i.isCompleted ? 'x' : ' '}] ${i.text}`).join('\n')
        : content
    }`;
    navigator.clipboard.writeText(textToCopy);
    setShowMenu(false);
  };

  const handleShareNote = async () => {
    const textToShare = `${title}\n\n${
      noteType === 'checklist'
        ? checklistItems.map((i) => `[${i.isCompleted ? 'x' : ' '}] ${i.text}`).join('\n')
        : content
    }`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'NoteFlow Note',
          text: textToShare,
        });
      } catch (err) {
        console.log('Share dismissed or failed:', err);
      }
    } else {
      navigator.clipboard.writeText(textToShare);
    }
    setShowMenu(false);
  };

  // Calculate words and characters
  const wordCount = (noteType === 'checklist'
    ? checklistItems.map((i) => i.text).join(' ')
    : content
  )
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const charCount = (noteType === 'checklist'
    ? checklistItems.map((i) => i.text).join('')
    : content
  ).length;

  const getFontSizeClass = () => {
    if (fontSize === 'compact') return 'text-sm sm:text-base leading-relaxed';
    if (fontSize === 'large') return 'text-lg sm:text-xl leading-loose';
    return 'text-base sm:text-lg leading-relaxed';
  };

  const getColorBg = () => {
    switch (color) {
      case 'indigo':
        return 'bg-[#EEF2FF] dark:bg-[#151928]';
      case 'emerald':
        return 'bg-[#ECFDF5] dark:bg-[#12231e]';
      case 'amber':
        return 'bg-[#FFFBEB] dark:bg-[#261f14]';
      case 'rose':
        return 'bg-[#FFF1F2] dark:bg-[#28161b]';
      case 'sky':
        return 'bg-[#F0F9FF] dark:bg-[#14232c]';
      case 'purple':
        return 'bg-[#FAF5FF] dark:bg-[#21172e]';
      default:
        return 'bg-[#F3F4F6] dark:bg-[#111318]';
    }
  };

  return (
    <div
      id="noteflow_editor_screen"
      className={`fixed inset-0 z-40 flex flex-col ${getColorBg()} transition-colors duration-200`}
    >
      {/* Top App Bar with Geometric Balance */}
      <div className="sticky top-0 z-10 px-4 sm:px-6 py-3.5 border-b border-gray-200/80 dark:border-gray-800/80 bg-inherit/90 backdrop-blur-md flex items-center justify-between gap-2">
        {/* Left: Back button & Save Status */}
        <div className="flex items-center gap-3">
          <button
            id="editor_back_btn"
            onClick={onClose}
            className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-all active:scale-95"
            aria-label="Back to Notes"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span
            id="editor_save_status_badge"
            className="text-xs font-bold px-3 py-1 rounded-full text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-900/60"
          >
            {saveStatus === 'saving' ? 'Saving...' : 'Saved'}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5">
          {/* Undo / Redo */}
          <button
            id="editor_undo_btn"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>

          <button
            id="editor_redo_btn"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          {/* Mode Switcher: Note vs Checklist */}
          <button
            id="editor_type_toggle_btn"
            onClick={() => {
              const newType = noteType === 'standard' ? 'checklist' : 'standard';
              setNoteType(newType);
              if (newType === 'checklist' && checklistItems.length === 0 && content.trim()) {
                // Convert text lines to checklist
                const lines = content.split('\n').filter((l) => l.trim());
                setChecklistItems(
                  lines.map((l, idx) => ({
                    id: `c_${Date.now()}_${idx}`,
                    text: l.replace(/^[•\-\*]\s*/, ''),
                    isCompleted: false,
                    order: idx,
                  }))
                );
              }
              triggerAutoSave();
            }}
            className={`p-2.5 rounded-2xl transition-all shadow-2xs border ${
              noteType === 'checklist'
                ? 'text-white bg-indigo-600 border-indigo-600'
                : 'text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border-gray-200/70 dark:border-gray-800 hover:border-indigo-300'
            }`}
            title={noteType === 'checklist' ? 'Switch to standard text note' : 'Switch to checklist note'}
          >
            {noteType === 'checklist' ? <CheckSquare className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
          </button>

          {/* Pin */}
          <button
            id="editor_pin_btn"
            onClick={handleTogglePinLocal}
            className={`p-2.5 rounded-2xl transition-all shadow-2xs border ${
              isPinned
                ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800'
                : 'text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border-gray-200/70 dark:border-gray-800 hover:border-indigo-300'
            }`}
            title={isPinned ? 'Unpin note' : 'Pin note'}
          >
            <Pin className={`w-4 h-4 ${isPinned ? 'fill-indigo-600 text-indigo-600' : ''}`} />
          </button>

          {/* Color Picker */}
          <div className="relative">
            <button
              id="editor_color_picker_btn"
              onClick={() => {
                setShowColorPicker(!showColorPicker);
                setShowTagPicker(false);
                setShowMenu(false);
              }}
              className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-all"
              title="Change note color"
            >
              <Palette className="w-4 h-4" />
            </button>

            {showColorPicker && (
              <div 
                id="editor_color_popup"
                className="absolute right-0 top-full mt-2 p-2.5 bg-white dark:bg-[#1A1D26] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 flex gap-2 z-20"
              >
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.key}
                    onClick={() => handleSelectColor(c.key)}
                    className={`w-8 h-8 rounded-full ${c.bg} border-2 flex items-center justify-center transition-transform hover:scale-110 ${
                      color === c.key ? 'border-indigo-600 dark:border-indigo-400' : 'border-transparent'
                    }`}
                    title={c.label}
                  >
                    {color === c.key && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 stroke-[3]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* More actions menu */}
          <div className="relative">
            <button
              id="editor_menu_btn"
              onClick={() => {
                setShowMenu(!showMenu);
                setShowColorPicker(false);
                setShowTagPicker(false);
              }}
              className="p-2.5 rounded-2xl text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div 
                id="editor_menu_popup"
                className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#1A1D26] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 py-1.5 z-20 text-xs font-semibold text-gray-700 dark:text-gray-200"
              >
                <button
                  id="editor_menu_archive_btn"
                  onClick={() => {
                    handleToggleArchiveLocal();
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2.5"
                >
                  <Archive className="w-4 h-4 text-gray-500" />
                  <span>{isArchived ? 'Unarchive' : 'Archive Note'}</span>
                </button>

                <button
                  id="editor_menu_copy_btn"
                  onClick={handleCopyNote}
                  className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2.5"
                >
                  <Copy className="w-4 h-4 text-gray-500" />
                  <span>Copy Text</span>
                </button>

                <button
                  id="editor_menu_share_btn"
                  onClick={handleShareNote}
                  className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2.5"
                >
                  <Share2 className="w-4 h-4 text-gray-500" />
                  <span>Share Note</span>
                </button>

                <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

                <button
                  id="editor_menu_delete_btn"
                  onClick={() => {
                    setShowMenu(false);
                    if (note?.id) onDelete(note.id);
                    onClose();
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center gap-2.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Note</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editor Body with Geometric Balance card frame */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 max-w-4xl w-full mx-auto flex flex-col">
        <div className="bg-white dark:bg-[#1A1D26] rounded-[32px] sm:rounded-[40px] border border-gray-200/70 dark:border-gray-800 shadow-sm p-6 sm:p-8 flex-1 flex flex-col">
          {/* Title Input */}
          <input
            id="note_editor_title_input"
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Title"
            className="w-full text-2xl sm:text-3xl font-bold bg-transparent outline-hidden text-gray-900 dark:text-white placeholder:text-gray-400 mb-4 tracking-tight"
          />

          {/* Tags Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/60"
              >
                #{t}
                <button
                  onClick={() => handleToggleTag(t)}
                  className="hover:text-rose-500 rounded-full ml-0.5"
                >
                  ×
                </button>
              </span>
            ))}

            {/* Add Tag Dropdown / Pill */}
            <div className="relative">
              <button
                id="editor_add_tag_pill_btn"
                onClick={() => setShowTagPicker(!showTagPicker)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 transition-colors"
              >
                <TagIcon className="w-3 h-3" />
                <span>+ Tag</span>
              </button>

              {showTagPicker && (
                <div 
                  id="editor_tag_picker_popup"
                  className="absolute left-0 top-full mt-2 w-56 bg-white dark:bg-[#1A1D26] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-3.5 z-20 text-xs"
                >
                  <p className="font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider text-[10px]">Select Tags</p>
                  <div className="space-y-1 max-h-36 overflow-y-auto mb-2">
                    {allTags.map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => handleToggleTag(tag.name)}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-left font-medium"
                      >
                        <span>#{tag.name}</span>
                        {tags.includes(tag.name) && <Check className="w-3.5 h-3.5 text-indigo-600 font-bold" />}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleCreateNewTag} className="flex gap-1.5 pt-2 border-t border-gray-100 dark:border-gray-800">
                    <input
                      type="text"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      placeholder="New tag..."
                      className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-xl px-2.5 py-1.5 outline-hidden text-xs text-gray-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={!newTagInput.trim()}
                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-40 hover:bg-indigo-700"
                    >
                      Add
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Content Area or Checklist Mode */}
          <div className="flex-1 flex flex-col">
            {noteType === 'checklist' ? (
              <ChecklistEditor items={checklistItems} onChange={handleChecklistChange} />
            ) : (
              <textarea
                id="note_editor_content_textarea"
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Write your note here..."
                className={`w-full flex-1 bg-transparent resize-none outline-hidden text-gray-800 dark:text-gray-100 placeholder:text-gray-400 min-h-[350px] leading-relaxed ${getFontSizeClass()}`}
              />
            )}
          </div>

          {/* Bottom Metadata Info */}
          <div className="pt-6 mt-auto border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400 dark:text-gray-500 font-medium">
            <div className="flex items-center gap-3">
              <span>{wordCount} words</span>
              <span>•</span>
              <span>{charCount} characters</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Modified {formatFullDateTime(note?.updatedAt || Date.now())}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
