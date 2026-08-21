import React, { useRef, useState } from 'react';
import { 
  X, 
  Moon, 
  Sun, 
  Monitor, 
  Type, 
  LayoutGrid, 
  List, 
  ShieldAlert, 
  Download, 
  Upload, 
  Trash2, 
  Smartphone, 
  CheckCircle2, 
  Info,
  Sparkles,
  RefreshCw,
  HardDrive
} from 'lucide-react';
import { AppSettings, FontSizeOption, ThemeMode, DisplayLayout } from '../types/note';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onExportData: () => Promise<void>;
  onImportData: (file: File) => Promise<void>;
  onResetData: () => Promise<void>;
  onOpenOnboarding: () => void;
  totalNotes: number;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onExportData,
  onImportData,
  onResetData,
  onOpenOnboarding,
  totalNotes,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [importing, setImporting] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      await onImportData(file);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div id="noteflow_settings_modal_root" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full max-w-xl max-h-[90vh] bg-white dark:bg-[#1A1D26] text-gray-900 dark:text-gray-100 rounded-[32px] shadow-2xl border border-gray-200/80 dark:border-gray-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-gray-200/80 dark:border-gray-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">Settings</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Preferences & Offline Storage</p>
          </div>
          <button
            id="settings_close_btn"
            onClick={onClose}
            className="p-2.5 rounded-2xl text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Appearance Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Appearance & Theme
            </h3>

            {/* Theme Selector */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                id="settings_theme_system"
                onClick={() => onUpdateSettings({ theme: 'system' })}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-xs font-bold gap-2 transition-all ${
                  settings.theme === 'system'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'bg-white dark:bg-[#1f2228] border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>System</span>
              </button>

              <button
                id="settings_theme_light"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-xs font-bold gap-2 transition-all ${
                  settings.theme === 'light'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'bg-white dark:bg-[#1f2228] border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light</span>
              </button>

              <button
                id="settings_theme_dark"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-xs font-bold gap-2 transition-all ${
                  settings.theme === 'dark'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'bg-white dark:bg-[#1f2228] border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark</span>
              </button>
            </div>

            {/* Font Size Selector */}
            <div className="pt-2">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 block">
                Editor Font Size
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(['compact', 'normal', 'large'] as FontSizeOption[]).map((size) => (
                  <button
                    key={size}
                    id={`settings_font_${size}`}
                    onClick={() => onUpdateSettings({ fontSize: size })}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold capitalize transition-all ${
                      settings.fontSize === size
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                        : 'bg-white dark:bg-[#1f2228] border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Default Note View Layout */}
            <div className="pt-2">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 block">
                Default Note View Layout
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  id="settings_layout_grid"
                  onClick={() => onUpdateSettings({ defaultView: 'grid' })}
                  className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    settings.defaultView === 'grid'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                      : 'bg-white dark:bg-[#1f2228] border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Grid Cards</span>
                </button>

                <button
                  id="settings_layout_list"
                  onClick={() => onUpdateSettings({ defaultView: 'list' })}
                  className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    settings.defaultView === 'list'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                      : 'bg-white dark:bg-[#1f2228] border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300'
                  }`}
                >
                  <List className="w-4 h-4" />
                  <span>List View</span>
                </button>
              </div>
            </div>
          </div>

          {/* Behavior & Safety */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Safety & UX
            </h3>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#1f2228] border border-gray-200/80 dark:border-gray-800">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                  Confirm before permanent deletion
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Prompt confirmation dialog before emptying trash or deleting permanently
                </p>
              </div>

              <input
                id="settings_confirm_delete_switch"
                type="checkbox"
                checked={settings.confirmDelete}
                onChange={(e) => onUpdateSettings({ confirmDelete: e.target.checked })}
                className="w-5 h-5 accent-indigo-600 cursor-pointer rounded"
              />
            </div>

            <button
              id="settings_replay_onboarding_btn"
              onClick={() => {
                onClose();
                onOpenOnboarding();
              }}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#1f2228] border border-gray-200/80 dark:border-gray-800 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <div>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200">Replay Feature Tour</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">View the welcome onboarding walkthrough</p>
                </div>
              </div>
            </button>
          </div>

          {/* Backup, Storage & Export */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Data & Offline Storage
            </h3>

            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <HardDrive className="w-4 h-4" />
                <span>Offline-First Storage Engine</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                NoteFlow uses a unified asynchronous storage abstraction (<code className="px-1.5 py-0.5 bg-white dark:bg-black/40 rounded text-[11px] font-mono">StorageService</code>). Your notes are kept locally on device with zero internet dependency and zero telemetry. Ready for seamless SQLite migration.
              </p>
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 pt-1">
                Total Notes in Storage: <strong className="text-indigo-600 dark:text-indigo-400">{totalNotes}</strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                id="settings_export_backup_btn"
                onClick={onExportData}
                className="flex items-center justify-center gap-2 py-3 px-3 rounded-2xl bg-white dark:bg-[#1f2228] border border-gray-200/80 dark:border-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-colors shadow-2xs"
              >
                <Download className="w-4 h-4 text-indigo-600" />
                <span>Export Backup (JSON)</span>
              </button>

              <button
                id="settings_import_backup_btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="flex items-center justify-center gap-2 py-3 px-3 rounded-2xl bg-white dark:bg-[#1f2228] border border-gray-200/80 dark:border-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-indigo-300 transition-colors shadow-2xs"
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>{importing ? 'Importing...' : 'Restore Backup'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Reset All Data */}
            <div className="pt-1">
              {!showResetConfirm ? (
                <button
                  id="settings_reset_data_btn"
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 px-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Reset All Local Data</span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 space-y-2.5">
                  <p className="text-xs font-bold text-rose-800 dark:text-rose-200">
                    Are you sure you want to erase all notes and settings?
                  </p>
                  <div className="flex gap-2">
                    <button
                      id="settings_confirm_reset_btn"
                      onClick={async () => {
                        await onResetData();
                        setShowResetConfirm(false);
                        onClose();
                      }}
                      className="px-3.5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700"
                    >
                      Yes, Erase Everything
                    </button>
                    <button
                      id="settings_cancel_reset_btn"
                      onClick={() => setShowResetConfirm(false)}
                      className="px-3.5 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* About Section */}
          <div className="pt-3 border-t border-gray-200/80 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 space-y-1">
            <div className="flex items-center justify-between font-bold text-gray-700 dark:text-gray-300">
              <span>NoteFlow Android</span>
              <span>v1.0.0 (Release)</span>
            </div>
            <p>Package: <code className="text-gray-800 dark:text-gray-200 font-mono">com.noteflow.app</code></p>
            <p>Built with Geometric Balance, Material 3, Capacitor Android, and offline storage architecture.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
