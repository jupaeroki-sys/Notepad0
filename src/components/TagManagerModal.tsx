import React, { useState } from 'react';
import { X, Plus, Trash2, Tag as TagIcon, Check } from 'lucide-react';
import { Tag } from '../types/note';

interface TagManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  tags: Tag[];
  onAddTag: (tag: { name: string; color: string }) => Promise<Tag>;
  onRemoveTag: (id: string) => Promise<void>;
}

const TAG_COLORS = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'purple'];

export const TagManagerModal: React.FC<TagManagerModalProps> = ({
  isOpen,
  onClose,
  tags,
  onAddTag,
  onRemoveTag,
}) => {
  const [tagName, setTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState('indigo');

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    await onAddTag({ name: tagName.trim(), color: selectedColor });
    setTagName('');
  };

  return (
    <div id="noteflow_tag_manager_root" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full max-w-md bg-white dark:bg-[#1A1D26] text-gray-900 dark:text-gray-100 rounded-[32px] shadow-2xl border border-gray-200/80 dark:border-gray-800 p-6 flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200/80 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <TagIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">Manage Tags</h2>
          </div>
          <button
            id="tag_manager_close_btn"
            onClick={onClose}
            className="p-2 rounded-2xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Create new tag form */}
        <form onSubmit={handleCreate} className="pt-4 space-y-3">
          <div className="flex gap-2">
            <input
              id="tag_manager_name_input"
              type="text"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="Tag name (e.g. Work, Ideas)..."
              className="flex-1 px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-gray-800/80 text-sm outline-hidden border border-gray-200/80 dark:border-gray-700/80 focus:border-indigo-600 text-gray-900 dark:text-white font-medium"
            />
            <button
              id="tag_manager_submit_btn"
              type="submit"
              disabled={!tagName.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-2xl shadow-xs transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add</span>
            </button>
          </div>

          {/* Color choices */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs text-gray-400 font-medium">Color:</span>
            <div className="flex items-center gap-2">
              {TAG_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-110 ${
                    selectedColor === c ? 'border-gray-900 dark:border-white scale-110 shadow-xs' : 'border-transparent'
                  }`}
                  style={{
                    backgroundColor:
                      c === 'indigo'
                        ? '#4F46E5'
                        : c === 'emerald'
                        ? '#10b981'
                        : c === 'amber'
                        ? '#f59e0b'
                        : c === 'rose'
                        ? '#f43f5e'
                        : c === 'sky'
                        ? '#0ea5e9'
                        : '#a855f7',
                  }}
                >
                  {selectedColor === c && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Existing Tags List */}
        <div className="flex-1 overflow-y-auto mt-4 pt-3 border-t border-gray-200/80 dark:border-gray-800 space-y-1.5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Existing Tags</p>
          {tags.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">No tags created yet</p>
          ) : (
            tags.map((tag) => (
              <div
                key={tag.id}
                id={`tag_item_row_${tag.id}`}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/60"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor:
                        tag.color === 'indigo'
                          ? '#4F46E5'
                          : tag.color === 'emerald'
                          ? '#10b981'
                          : tag.color === 'amber'
                          ? '#f59e0b'
                          : tag.color === 'rose'
                          ? '#f43f5e'
                          : tag.color === 'sky'
                          ? '#0ea5e9'
                          : '#a855f7',
                    }}
                  />
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">#{tag.name}</span>
                </div>

                <button
                  id={`tag_delete_btn_${tag.id}`}
                  type="button"
                  onClick={() => onRemoveTag(tag.id)}
                  className="p-1.5 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  title="Delete Tag"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
