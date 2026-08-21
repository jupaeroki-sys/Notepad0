/**
 * NoteFlow - Production-Quality Android Notepad
 * Material 3 Design • Offline-First Storage • Capacitor Ready
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Plus, 
  CheckSquare, 
  FileText, 
  Pin, 
  Sparkles, 
  Trash2, 
  Inbox, 
  Archive, 
  Layers, 
  ChevronDown, 
  Smartphone,
  CheckCircle2
} from 'lucide-react';
import { AppSettings, ChecklistItem, Note, Tag, ViewMode, DisplayLayout } from './types/note';
import { notesService } from './services/notes.service';
import { Header } from './components/Header';
import { NavigationDrawer } from './components/NavigationDrawer';
import { NoteCard } from './components/NoteCard';
import { NoteEditor } from './components/NoteEditor';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { OnboardingModal } from './components/OnboardingModal';
import { TagManagerModal } from './components/TagManagerModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer, ToastMessage } from './components/Toast';
import { App as CapacitorApp } from '@capacitor/app';

export default function App() {
  // Application Data States
  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'system',
    fontSize: 'normal',
    defaultView: 'grid',
    confirmDelete: true,
    hasCompletedOnboarding: false,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  });
  const [isLoading, setIsLoading] = useState(true);

  // View and UI States
  const [currentView, setCurrentView] = useState<ViewMode>('all');
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);
  const [displayLayout, setDisplayLayout] = useState<DisplayLayout>('grid');

  // Modals & Panels
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeEditingNote, setActiveEditingNote] = useState<Note | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [fabMenuOpen, setFabMenuOpen] = useState(false);

  // Confirmation Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (
    text: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info',
    actionLabel?: string,
    onAction?: () => void
  ) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastMessage = { id, text, type, actionLabel, onAction };
    setToasts((prev) => [...prev, newToast]);

    // Auto dismiss after 4.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      await notesService.initialize();
      const [fetchedNotes, fetchedSettings, fetchedTags] = await Promise.all([
        notesService.getNotes(),
        notesService.getSettings(),
        notesService.getTags(),
      ]);

      setNotes(fetchedNotes);
      setSettings(fetchedSettings);
      setDisplayLayout(fetchedSettings.defaultView || 'grid');
      setTags(fetchedTags);

      if (!fetchedSettings.hasCompletedOnboarding) {
        setOnboardingOpen(true);
      }
    } catch (e) {
      console.error('Failed to load NoteFlow storage:', e);
      addToast('Storage error loading notes', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Theme application
  useEffect(() => {
    const applyTheme = () => {
      const isDark =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    applyTheme();

    if (settings.theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    }
  }, [settings.theme]);

  // Android Hardware / Capacitor Back Button Handler
  useEffect(() => {
    let backListenerHandle: any = null;

    try {
      backListenerHandle = CapacitorApp.addListener('backButton', () => {
        if (isEditorOpen) {
          setIsEditorOpen(false);
          setActiveEditingNote(null);
        } else if (searchOpen) {
          setSearchOpen(false);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (tagManagerOpen) {
          setTagManagerOpen(false);
        } else if (onboardingOpen) {
          setOnboardingOpen(false);
        } else if (drawerOpen) {
          setDrawerOpen(false);
        } else if (selectedTag) {
          setSelectedTag(undefined);
        } else if (currentView !== 'all') {
          setCurrentView('all');
        } else {
          CapacitorApp.exitApp();
        }
      });
    } catch {
      // Running in browser preview
    }

    return () => {
      if (backListenerHandle && backListenerHandle.remove) {
        backListenerHandle.remove();
      }
    };
  }, [
    isEditorOpen,
    searchOpen,
    settingsOpen,
    tagManagerOpen,
    onboardingOpen,
    drawerOpen,
    selectedTag,
    currentView,
  ]);

  // Note CRUD Actions
  const handleCreateNote = (type: 'standard' | 'checklist' = 'standard') => {
    const now = Date.now();
    const newNote: Note = {
      id: `note_${now}_${Math.random().toString(36).substring(2, 7)}`,
      title: '',
      content: '',
      checklistItems: type === 'checklist' ? [{ id: `c_${now}_1`, text: '', isCompleted: false, order: 0 }] : [],
      type,
      createdAt: now,
      updatedAt: now,
      isPinned: false,
      isArchived: false,
      isDeleted: false,
      tags: selectedTag ? [selectedTag] : [],
      color: 'default',
    };
    setActiveEditingNote(newNote);
    setIsEditorOpen(true);
    setFabMenuOpen(false);
  };

  const handleOpenNote = (note: Note) => {
    setActiveEditingNote(note);
    setIsEditorOpen(true);
  };

  const handleSaveNote = async (noteData: Partial<Note> & { title: string }): Promise<Note> => {
    const saved = await notesService.saveNote(noteData);
    const updatedNotes = await notesService.getNotes();
    setNotes(updatedNotes);
    setActiveEditingNote(saved);
    return saved;
  };

  const handleDeleteNote = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const note = notes.find((n) => n.id === id);
    if (!note) return;

    if (note.isDeleted) {
      // Permanent delete
      if (settings.confirmDelete) {
        setConfirmDialog({
          isOpen: true,
          title: 'Delete Permanently?',
          message: `Are you sure you want to permanently erase "${note.title || 'Untitled'}"? This action cannot be undone.`,
          confirmLabel: 'Delete Forever',
          onConfirm: async () => {
            await notesService.deleteNote(id, true);
            setNotes(await notesService.getNotes());
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            addToast('Note permanently deleted', 'info');
          },
        });
      } else {
        await notesService.deleteNote(id, true);
        setNotes(await notesService.getNotes());
        addToast('Note permanently deleted', 'info');
      }
    } else {
      // Move to trash with Undo
      await notesService.deleteNote(id, false);
      setNotes(await notesService.getNotes());
      addToast('Note moved to trash', 'info', 'Undo', async () => {
        await notesService.restoreNote(id);
        setNotes(await notesService.getNotes());
      });
    }
  };

  const handleRestoreNote = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await notesService.restoreNote(id);
    setNotes(await notesService.getNotes());
    addToast('Note restored to active notes', 'success');
  };

  const handleTogglePin = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus = await notesService.togglePin(id);
    setNotes(await notesService.getNotes());
    addToast(newStatus ? 'Note pinned to top' : 'Note unpinned', 'info');
  };

  const handleToggleArchive = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus = await notesService.toggleArchive(id);
    setNotes(await notesService.getNotes());
    addToast(
      newStatus ? 'Note moved to archive' : 'Note restored from archive',
      'info',
      'Undo',
      async () => {
        await notesService.toggleArchive(id);
        setNotes(await notesService.getNotes());
      }
    );
  };

  const handleDuplicateNote = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const duplicated = await notesService.duplicateNote(id);
    if (duplicated) {
      setNotes(await notesService.getNotes());
      addToast('Note duplicated', 'success');
    }
  };

  const handleShareNote = async (note: Note, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const textToShare = `${note.title}\n\n${
      note.type === 'checklist'
        ? (note.checklistItems || []).map((i) => `[${i.isCompleted ? 'x' : ' '}] ${i.text}`).join('\n')
        : note.content
    }`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: note.title || 'NoteFlow Note',
          text: textToShare,
        });
      } catch (err) {
        // Share cancelled or unavailable
      }
    } else {
      navigator.clipboard.writeText(textToShare);
      addToast('Note copied to clipboard for sharing', 'success');
    }
  };

  const handleEmptyTrash = () => {
    if (settings.confirmDelete) {
      setConfirmDialog({
        isOpen: true,
        title: 'Empty Trash?',
        message: 'All notes in the trash will be permanently erased. This cannot be undone.',
        confirmLabel: 'Empty Trash',
        onConfirm: async () => {
          await notesService.emptyTrash();
          setNotes(await notesService.getNotes());
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
          addToast('Trash emptied', 'info');
        },
      });
    } else {
      notesService.emptyTrash().then(async () => {
        setNotes(await notesService.getNotes());
        addToast('Trash emptied', 'info');
      });
    }
  };

  // Settings & Storage Actions
  const handleUpdateSettings = async (newSettings: Partial<AppSettings>) => {
    const updated = await notesService.saveSettings(newSettings);
    setSettings(updated);
    if (newSettings.defaultView) {
      setDisplayLayout(newSettings.defaultView);
    }
    addToast('Settings updated', 'info');
  };

  const handleExportData = async () => {
    try {
      const json = await notesService.exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `noteflow_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Backup downloaded successfully', 'success');
    } catch (e) {
      addToast('Failed to export data', 'error');
    }
  };

  const handleImportData = async (file: File) => {
    try {
      const text = await file.text();
      const result = await notesService.importBackupData(text);
      const [fetchedNotes, fetchedTags] = await Promise.all([
        notesService.getNotes(),
        notesService.getTags(),
      ]);
      setNotes(fetchedNotes);
      setTags(fetchedTags);
      addToast(`Successfully imported ${result.count} notes!`, 'success');
    } catch (e: any) {
      addToast(e.message || 'Failed to import backup', 'error');
    }
  };

  const handleResetData = async () => {
    await notesService.resetAllData();
    await loadData();
    addToast('All data reset to factory defaults', 'info');
  };

  const handleAddNewTag = async (tagName: string): Promise<Tag> => {
    const added = await notesService.addTag({ name: tagName, color: 'indigo' });
    setTags(await notesService.getTags());
    return added;
  };

  const handleRemoveTag = async (id: string): Promise<void> => {
    await notesService.removeTag(id);
    setTags(await notesService.getTags());
    setNotes(await notesService.getNotes());
    if (selectedTag) setSelectedTag(undefined);
    addToast('Tag removed', 'info');
  };

  // Compute counts for NavigationDrawer badges
  const counts = useMemo(() => {
    const active = notes.filter((n) => !n.isDeleted && !n.isArchived);
    return {
      all: active.length,
      pinned: active.filter((n) => n.isPinned).length,
      recent: active.slice(0, 5).length,
      archive: notes.filter((n) => n.isArchived && !n.isDeleted).length,
      trash: notes.filter((n) => n.isDeleted).length,
    };
  }, [notes]);

  // Filtered notes for current view
  const { pinned: pinnedNotes, unpinned: unpinnedNotes } = useMemo(() => {
    return notesService.filterNotes(notes, currentView, selectedTag);
  }, [notes, currentView, selectedTag]);

  const totalVisibleNotes = pinnedNotes.length + unpinnedNotes.length;

  return (
    <div
      id="noteflow_app_container"
      className="min-h-screen bg-[#F3F4F6] dark:bg-[#111318] text-gray-900 dark:text-gray-100 flex flex-col font-sans transition-colors duration-200"
    >
      {/* Top Header */}
      <Header
        currentView={currentView}
        selectedTag={selectedTag}
        displayLayout={displayLayout}
        onToggleLayout={() =>
          setDisplayLayout((prev) => (prev === 'grid' ? 'list' : 'grid'))
        }
        onOpenDrawer={() => setDrawerOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onClearTagFilter={() => setSelectedTag(undefined)}
        totalNotesCount={totalVisibleNotes}
        tags={tags}
        onSelectTag={(tag) => {
          setCurrentView('tag');
          setSelectedTag(tag);
        }}
        onEmptyTrash={handleEmptyTrash}
      />

      {/* Main Screen Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-4 sm:py-6 pb-28">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400 space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-gray-100 dark:bg-[#111318] border border-gray-200 dark:border-gray-800 shadow-lg flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="NoteFlow" className="w-full h-full object-contain p-1" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-semibold">Loading NoteFlow...</p>
            </div>
          </div>
        ) : totalVisibleNotes === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center select-none animate-in fade-in duration-300">
            <div className="w-20 h-20 rounded-3xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner mb-4 border border-indigo-200/50 dark:border-indigo-900/50">
              {currentView === 'trash' ? (
                <Trash2 className="w-9 h-9 opacity-80" />
              ) : currentView === 'archive' ? (
                <Archive className="w-9 h-9 opacity-80" />
              ) : (
                <Inbox className="w-9 h-9 opacity-80" />
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200 mb-1 tracking-tight">
              {currentView === 'trash'
                ? 'Trash is Empty'
                : currentView === 'archive'
                ? 'No Archived Notes'
                : selectedTag
                ? `No Notes Tagged #${selectedTag}`
                : currentView === 'pinned'
                ? 'No Pinned Notes'
                : 'No Notes Yet'}
            </h2>

            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6 leading-relaxed">
              {currentView === 'trash'
                ? 'Notes that you delete will show up here before permanent removal.'
                : currentView === 'archive'
                ? 'Archive completed notes to keep your workspace clear and tidy.'
                : selectedTag
                ? `Create a new note and add #${selectedTag} to view it here.`
                : 'Tap the Floating Action Button (+) below to capture your first note or checklist!'}
            </p>

            {currentView !== 'trash' && currentView !== 'archive' && (
              <button
                id="empty_state_create_btn"
                onClick={() => handleCreateNote('standard')}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-md shadow-indigo-600/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Note</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* PINNED NOTES SECTION */}
            {pinnedNotes.length > 0 && currentView !== 'trash' && currentView !== 'archive' && (
              <section id="pinned_notes_section" className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <Pin className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Pinned ({pinnedNotes.length})
                  </h2>
                </div>

                <div
                  className={`grid gap-4 ${
                    displayLayout === 'grid'
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1'
                  }`}
                >
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      layout={displayLayout}
                      onOpen={handleOpenNote}
                      onTogglePin={handleTogglePin}
                      onToggleArchive={handleToggleArchive}
                      onDelete={handleDeleteNote}
                      onRestore={handleRestoreNote}
                      onDuplicate={handleDuplicateNote}
                      onShare={handleShareNote}
                      isTrashView={currentView === 'trash'}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* ALL / UNPINNED / RECENT NOTES SECTION */}
            {unpinnedNotes.length > 0 && (
              <section id="other_notes_section" className="space-y-3">
                {pinnedNotes.length > 0 && currentView !== 'trash' && currentView !== 'archive' && (
                  <div className="flex items-center gap-2 px-1 pt-2">
                    <Layers className="w-3.5 h-3.5 text-gray-400" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Others ({unpinnedNotes.length})
                    </h2>
                  </div>
                )}

                <div
                  className={`grid gap-4 ${
                    displayLayout === 'grid'
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1'
                  }`}
                >
                  {unpinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      layout={displayLayout}
                      onOpen={handleOpenNote}
                      onTogglePin={handleTogglePin}
                      onToggleArchive={handleToggleArchive}
                      onDelete={handleDeleteNote}
                      onRestore={handleRestoreNote}
                      onDuplicate={handleDuplicateNote}
                      onShare={handleShareNote}
                      isTrashView={currentView === 'trash'}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Material 3 Floating Action Button (FAB) for Note Creation */}
      {currentView !== 'trash' && (
        <div id="noteflow_fab_container" className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-2.5">
          {/* Quick choices when FAB menu is opened */}
          {fabMenuOpen && (
            <div className="flex flex-col items-end gap-2 mb-1 animate-in slide-in-from-bottom-3 duration-200">
              <button
                id="fab_quick_checklist_btn"
                onClick={() => handleCreateNote('checklist')}
                className="flex items-center gap-2.5 px-4 py-2.5 bg-white dark:bg-[#1A1D26] text-gray-800 dark:text-gray-100 rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-transform active:scale-95"
              >
                <span>New Checklist</span>
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckSquare className="w-3.5 h-3.5" />
                </div>
              </button>

              <button
                id="fab_quick_note_btn"
                onClick={() => handleCreateNote('standard')}
                className="flex items-center gap-2.5 px-4 py-2.5 bg-white dark:bg-[#1A1D26] text-gray-800 dark:text-gray-100 rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-transform active:scale-95"
              >
                <span>New Note</span>
                <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <FileText className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>
          )}

          {/* Primary FAB Button */}
          <button
            id="noteflow_primary_fab"
            onClick={() => {
              if (fabMenuOpen) {
                setFabMenuOpen(false);
              } else {
                handleCreateNote('standard');
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setFabMenuOpen(!fabMenuOpen);
            }}
            className="w-14 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-90 text-white shadow-xl shadow-indigo-600/30 flex items-center justify-center transition-all duration-200"
            aria-label="Create note"
            title="Create Note (or click options)"
          >
            <Plus className={`w-7 h-7 stroke-[2.5] transition-transform ${fabMenuOpen ? 'rotate-45' : ''}`} />
          </button>
        </div>
      )}

      {/* Navigation Drawer */}
      <NavigationDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentView={currentView}
        onSelectView={(view, tag) => {
          setCurrentView(view);
          setSelectedTag(tag);
        }}
        selectedTag={selectedTag}
        tags={tags}
        onOpenTagManager={() => setTagManagerOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        counts={counts}
      />

      {/* Fullscreen Note Editor */}
      {isEditorOpen && (
        <NoteEditor
          note={activeEditingNote}
          onSave={handleSaveNote}
          onClose={() => {
            setIsEditorOpen(false);
            setActiveEditingNote(null);
          }}
          onDelete={(id) => handleDeleteNote(id)}
          onTogglePin={handleTogglePin}
          onToggleArchive={handleToggleArchive}
          allTags={tags}
          onAddNewTag={handleAddNewTag}
          fontSize={settings.fontSize}
        />
      )}

      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        notes={notes}
        tags={tags}
        onSelectNote={(note) => {
          handleOpenNote(note);
        }}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onExportData={handleExportData}
        onImportData={handleImportData}
        onResetData={handleResetData}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        totalNotes={notes.length}
      />

      {/* Onboarding Tour Modal */}
      <OnboardingModal
        isOpen={onboardingOpen}
        onComplete={() => {
          setOnboardingOpen(false);
          handleUpdateSettings({ hasCompletedOnboarding: true });
        }}
      />

      {/* Tag Manager Modal */}
      <TagManagerModal
        isOpen={tagManagerOpen}
        onClose={() => setTagManagerOpen(false)}
        tags={tags}
        onAddTag={handleAddNewTag}
        onRemoveTag={handleRemoveTag}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Android Material Snackbar / Toast Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
