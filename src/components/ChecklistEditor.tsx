import React, { useState, useRef } from 'react';
import { Plus, Trash2, Check, GripVertical, CheckCircle2 } from 'lucide-react';
import { ChecklistItem } from '../types/note';

interface ChecklistEditorProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}

export const ChecklistEditor: React.FC<ChecklistEditorProps> = ({ items, onChange }) => {
  const [newItemText, setNewItemText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleToggleItem = (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    );
    onChange(updated);
  };

  const handleTextChange = (id: string, text: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, text } : item));
    onChange(updated);
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    onChange(updated);
  };

  const handleAddItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newItemText.trim()) return;

    const newItem: ChecklistItem = {
      id: `check_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: newItemText.trim(),
      isCompleted: false,
      order: items.length,
    };

    onChange([...items, newItem]);
    setNewItemText('');
    inputRef.current?.focus();
  };

  const handleClearCompleted = () => {
    const active = items.filter((i) => !i.isCompleted);
    onChange(active);
  };

  const completedCount = items.filter((i) => i.isCompleted).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div id="checklist_editor_container" className="space-y-4 py-2 select-none">
      {/* Progress Bar Header */}
      {totalCount > 0 && (
        <div className="flex items-center justify-between gap-4 p-3.5 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-200/70 dark:border-gray-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>
              {completedCount} of {totalCount} completed ({progressPercent}%)
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-24 sm:w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {completedCount > 0 && (
              <button
                id="clear_completed_checklist_btn"
                type="button"
                onClick={handleClearCompleted}
                className="text-[11px] font-bold text-gray-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              >
                Clear completed
              </button>
            )}
          </div>
        </div>
      )}

      {/* Checklist items list */}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={item.id}
            id={`checklist_item_row_${item.id}`}
            className="group flex items-center gap-2.5 p-2.5 rounded-2xl bg-white dark:bg-[#1A1D26] border border-gray-200/70 dark:border-gray-800 hover:border-indigo-300 dark:hover:border-indigo-700/60 shadow-2xs transition-colors"
          >
            {/* Checkbox button */}
            <button
              id={`checklist_item_checkbox_${item.id}`}
              type="button"
              onClick={() => handleToggleItem(item.id)}
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                item.isCompleted
                  ? 'bg-indigo-600 border-indigo-600 text-white animate-check shadow-2xs'
                  : 'border-gray-300 dark:border-gray-600 hover:border-indigo-500 bg-transparent'
              }`}
              aria-label={item.isCompleted ? 'Mark uncompleted' : 'Mark completed'}
            >
              {item.isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
            </button>

            {/* Item text input */}
            <input
              id={`checklist_item_input_${item.id}`}
              type="text"
              value={item.text}
              onChange={(e) => handleTextChange(item.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  inputRef.current?.focus();
                }
              }}
              placeholder="Task item..."
              className={`flex-1 text-sm bg-transparent outline-hidden transition-all ${
                item.isCompleted
                  ? 'line-through text-gray-400 dark:text-gray-500'
                  : 'text-gray-800 dark:text-gray-100 font-medium'
              }`}
            />

            {/* Delete button */}
            <button
              id={`checklist_item_delete_${item.id}`}
              type="button"
              onClick={() => handleDeleteItem(item.id)}
              className="p-1.5 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-0 group-hover:opacity-100 transition-all"
              title="Delete item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Add New Item Input */}
      <form onSubmit={handleAddItem} className="flex items-center gap-2 pt-1">
        <div className="w-6 h-6 rounded-lg border border-dashed border-gray-400 dark:border-gray-600 flex items-center justify-center shrink-0 text-gray-400">
          <Plus className="w-3.5 h-3.5" />
        </div>

        <input
          ref={inputRef}
          id="checklist_new_item_input"
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add a new checklist item (press Enter)..."
          className="flex-1 text-sm bg-transparent border-b border-transparent focus:border-indigo-500 outline-hidden py-1 px-1 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 font-medium"
        />

        <button
          id="checklist_add_btn"
          type="submit"
          disabled={!newItemText.trim()}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          Add
        </button>
      </form>
    </div>
  );
};
