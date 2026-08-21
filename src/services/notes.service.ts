/**
 * Notes Service for NoteFlow
 * 
 * Handles all business logic, note lifecycle, indexing, searching,
 * tag management, and persistence through StorageService.
 */

import { AppSettings, ChecklistItem, Note, Tag, ViewMode } from '../types/note';
import { storageService, StorageService } from './storage.service';

const STORAGE_KEYS = {
  NOTES: 'noteflow_notes_v1',
  SETTINGS: 'noteflow_settings_v1',
  TAGS: 'noteflow_tags_v1',
  INITIALIZED: 'noteflow_initialized_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  fontSize: 'normal',
  defaultView: 'grid',
  confirmDelete: true,
  hasCompletedOnboarding: false,
  sortBy: 'updatedAt',
  sortOrder: 'desc',
};

const DEFAULT_TAGS: Tag[] = [
  { id: 'tag_work', name: 'Work', color: 'indigo' },
  { id: 'tag_personal', name: 'Personal', color: 'emerald' },
  { id: 'tag_ideas', name: 'Ideas', color: 'amber' },
  { id: 'tag_todo', name: 'Tasks', color: 'rose' },
];

const SEED_NOTES: Note[] = [
  {
    id: 'seed_welcome',
    title: '✨ Welcome to NoteFlow',
    content: 'NoteFlow is your high-speed, distraction-free Android notepad designed with Material 3 aesthetics.\n\nKey Highlights:\n• Fully offline-first architecture\n• Real-time auto-saving\n• Seamless checklists\n• Pinning, tagging & smart search\n• Light and dark theme matching Android Material You\n\nTap this card to start editing or explore the Floating Action Button below!',
    type: 'standard',
    createdAt: Date.now() - 3600000 * 2,
    updatedAt: Date.now() - 3600000 * 2,
    isPinned: true,
    isArchived: false,
    isDeleted: false,
    tags: ['Ideas', 'Personal'],
    color: 'indigo',
  },
  {
    id: 'seed_checklist',
    title: '🛒 Weekend Packing & Groceries',
    content: 'Essential items for the upcoming weekend trip.',
    checklistItems: [
      { id: 'c1', text: 'Pack USB-C Android charger & battery pack', isCompleted: true, order: 0 },
      { id: 'c2', text: 'Download offline maps & flight boarding pass', isCompleted: true, order: 1 },
      { id: 'c3', text: 'Pick up organic artisan coffee beans', isCompleted: false, order: 2 },
      { id: 'c4', text: 'Comfortable trail walking sneakers', isCompleted: false, order: 3 },
      { id: 'c5', text: 'Noise-canceling earphones', isCompleted: false, order: 4 },
    ],
    type: 'checklist',
    createdAt: Date.now() - 3600000 * 5,
    updatedAt: Date.now() - 3600000 * 4,
    isPinned: true,
    isArchived: false,
    isDeleted: false,
    tags: ['Tasks', 'Personal'],
    color: 'emerald',
  },
  {
    id: 'seed_features',
    title: '💡 Pro Tips for Fast Writing',
    content: '1. Use tags to group research and projects cleanly.\n2. In the note editor, switch between Standard Text and Checklist mode anytime.\n3. Search supports title, content, tags, and checklist items instantly.\n4. Export and backup your data anytime from Settings as clean JSON or text.',
    type: 'standard',
    createdAt: Date.now() - 3600000 * 24,
    updatedAt: Date.now() - 3600000 * 12,
    isPinned: false,
    isArchived: false,
    isDeleted: false,
    tags: ['Work', 'Ideas'],
    color: 'amber',
  },
];

export class NotesService {
  private static instance: NotesService;
  private storage: StorageService;
  private notesCache: Note[] | null = null;
  private settingsCache: AppSettings | null = null;
  private tagsCache: Tag[] | null = null;

  private constructor(storage: StorageService) {
    this.storage = storage;
  }

  public static getInstance(): NotesService {
    if (!NotesService.instance) {
      NotesService.instance = new NotesService(storageService);
    }
    return NotesService.instance;
  }

  /**
   * Initializes storage with sample notes if running for the first time
   */
  public async initialize(): Promise<void> {
    const initialized = await this.storage.get<boolean>(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      await this.storage.set(STORAGE_KEYS.NOTES, SEED_NOTES);
      await this.storage.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      await this.storage.set(STORAGE_KEYS.TAGS, DEFAULT_TAGS);
      await this.storage.set(STORAGE_KEYS.INITIALIZED, true);
      this.notesCache = [...SEED_NOTES];
      this.settingsCache = { ...DEFAULT_SETTINGS };
      this.tagsCache = [...DEFAULT_TAGS];
    }
  }

  public async getNotes(): Promise<Note[]> {
    if (!this.notesCache) {
      const stored = await this.storage.get<Note[]>(STORAGE_KEYS.NOTES);
      if (!stored) {
        await this.initialize();
        return this.notesCache || [];
      }
      this.notesCache = stored;
    }
    return [...this.notesCache];
  }

  public async getNoteById(id: string): Promise<Note | null> {
    const notes = await this.getNotes();
    const found = notes.find((n) => n.id === id);
    return found ? { ...found } : null;
  }

  public async saveNote(note: Partial<Note> & { title: string; content?: string }): Promise<Note> {
    const notes = await this.getNotes();
    const now = Date.now();

    let savedNote: Note;
    const existingIndex = notes.findIndex((n) => n.id === note.id);

    if (existingIndex >= 0) {
      savedNote = {
        ...notes[existingIndex],
        ...note,
        updatedAt: now,
      };
      notes[existingIndex] = savedNote;
    } else {
      savedNote = {
        id: note.id || `note_${now}_${Math.random().toString(36).substring(2, 9)}`,
        title: note.title.trim() || 'Untitled Note',
        content: note.content || '',
        checklistItems: note.checklistItems || [],
        type: note.type || 'standard',
        createdAt: note.createdAt || now,
        updatedAt: now,
        isPinned: note.isPinned ?? false,
        isArchived: note.isArchived ?? false,
        isDeleted: note.isDeleted ?? false,
        tags: note.tags || [],
        color: note.color || 'default',
      };
      notes.unshift(savedNote);
    }

    this.notesCache = notes;
    await this.storage.set(STORAGE_KEYS.NOTES, notes);
    return savedNote;
  }

  public async deleteNote(id: string, permanent: boolean = false): Promise<void> {
    let notes = await this.getNotes();
    if (permanent) {
      notes = notes.filter((n) => n.id !== id);
    } else {
      notes = notes.map((n) => (n.id === id ? { ...n, isDeleted: true, updatedAt: Date.now() } : n));
    }
    this.notesCache = notes;
    await this.storage.set(STORAGE_KEYS.NOTES, notes);
  }

  public async restoreNote(id: string): Promise<void> {
    const notes = await this.getNotes();
    const updated = notes.map((n) => (n.id === id ? { ...n, isDeleted: false, updatedAt: Date.now() } : n));
    this.notesCache = updated;
    await this.storage.set(STORAGE_KEYS.NOTES, updated);
  }

  public async emptyTrash(): Promise<void> {
    let notes = await this.getNotes();
    notes = notes.filter((n) => !n.isDeleted);
    this.notesCache = notes;
    await this.storage.set(STORAGE_KEYS.NOTES, notes);
  }

  public async togglePin(id: string): Promise<boolean> {
    const notes = await this.getNotes();
    let newStatus = false;
    const updated = notes.map((n) => {
      if (n.id === id) {
        newStatus = !n.isPinned;
        return { ...n, isPinned: newStatus, updatedAt: Date.now() };
      }
      return n;
    });
    this.notesCache = updated;
    await this.storage.set(STORAGE_KEYS.NOTES, updated);
    return newStatus;
  }

  public async toggleArchive(id: string): Promise<boolean> {
    const notes = await this.getNotes();
    let newStatus = false;
    const updated = notes.map((n) => {
      if (n.id === id) {
        newStatus = !n.isArchived;
        return { ...n, isArchived: newStatus, updatedAt: Date.now() };
      }
      return n;
    });
    this.notesCache = updated;
    await this.storage.set(STORAGE_KEYS.NOTES, updated);
    return newStatus;
  }

  public async duplicateNote(id: string): Promise<Note | null> {
    const note = await this.getNoteById(id);
    if (!note) return null;

    const duplicated: Note = {
      ...note,
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: `${note.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isPinned: false,
    };

    return this.saveNote(duplicated);
  }

  public async getSettings(): Promise<AppSettings> {
    if (!this.settingsCache) {
      const stored = await this.storage.get<AppSettings>(STORAGE_KEYS.SETTINGS);
      this.settingsCache = stored ? { ...DEFAULT_SETTINGS, ...stored } : { ...DEFAULT_SETTINGS };
    }
    return { ...this.settingsCache };
  }

  public async saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.getSettings();
    const updated: AppSettings = { ...current, ...settings };
    this.settingsCache = updated;
    await this.storage.set(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }

  public async getTags(): Promise<Tag[]> {
    if (!this.tagsCache) {
      const stored = await this.storage.get<Tag[]>(STORAGE_KEYS.TAGS);
      this.tagsCache = stored || [...DEFAULT_TAGS];
    }
    return [...this.tagsCache];
  }

  public async addTag(tag: { name: string; color: string }): Promise<Tag> {
    const tags = await this.getTags();
    const trimmed = tag.name.trim();
    const existing = tags.find((t) => t.name.toLowerCase() === trimmed.toLowerCase());
    if (existing) return existing;

    const newTag: Tag = {
      id: `tag_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      color: tag.color || 'indigo',
    };
    tags.push(newTag);
    this.tagsCache = tags;
    await this.storage.set(STORAGE_KEYS.TAGS, tags);
    return newTag;
  }

  public async removeTag(id: string): Promise<void> {
    let tags = await this.getTags();
    const tagToRemove = tags.find((t) => t.id === id);
    tags = tags.filter((t) => t.id !== id);
    this.tagsCache = tags;
    await this.storage.set(STORAGE_KEYS.TAGS, tags);

    // Remove this tag from notes as well
    if (tagToRemove) {
      const notes = await this.getNotes();
      const updatedNotes = notes.map((n) => ({
        ...n,
        tags: n.tags.filter((t) => t.toLowerCase() !== tagToRemove.name.toLowerCase()),
      }));
      this.notesCache = updatedNotes;
      await this.storage.set(STORAGE_KEYS.NOTES, updatedNotes);
    }
  }

  public filterNotes(
    notes: Note[],
    viewMode: ViewMode,
    selectedTag?: string,
    searchQuery?: string
  ): { pinned: Note[]; unpinned: Note[] } {
    let filtered = [...notes];

    // Filter by view mode
    if (viewMode === 'trash') {
      filtered = filtered.filter((n) => n.isDeleted);
    } else {
      filtered = filtered.filter((n) => !n.isDeleted);

      if (viewMode === 'archive') {
        filtered = filtered.filter((n) => n.isArchived);
      } else {
        filtered = filtered.filter((n) => !n.isArchived);

        if (viewMode === 'pinned') {
          filtered = filtered.filter((n) => n.isPinned);
        } else if (viewMode === 'tag' && selectedTag) {
          filtered = filtered.filter((n) =>
            n.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
          );
        }
      }
    }

    // Filter by search query
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((n) => {
        const titleMatch = n.title.toLowerCase().includes(q);
        const contentMatch = n.content.toLowerCase().includes(q);
        const tagMatch = n.tags.some((t) => t.toLowerCase().includes(q));
        const checklistMatch = n.checklistItems?.some((c) => c.text.toLowerCase().includes(q));
        return titleMatch || contentMatch || tagMatch || checklistMatch;
      });
    }

    // Sort by updated time descending
    filtered.sort((a, b) => b.updatedAt - a.updatedAt);

    if (viewMode === 'trash' || viewMode === 'archive') {
      return { pinned: [], unpinned: filtered };
    }

    return {
      pinned: filtered.filter((n) => n.isPinned),
      unpinned: filtered.filter((n) => !n.isPinned),
    };
  }

  public async exportAllData(): Promise<string> {
    const notes = await this.getNotes();
    const settings = await this.getSettings();
    const tags = await this.getTags();

    const backup = {
      app: 'NoteFlow',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      notes,
      tags,
      settings,
    };

    return JSON.stringify(backup, null, 2);
  }

  public async importBackupData(jsonString: string): Promise<{ count: number }> {
    try {
      const data = JSON.parse(jsonString);
      if (!Array.isArray(data.notes)) {
        throw new Error('Invalid backup file: notes array missing');
      }

      // Merge notes avoiding duplicate IDs
      const currentNotes = await this.getNotes();
      const currentIds = new Set(currentNotes.map((n) => n.id));
      const newNotes: Note[] = [...currentNotes];

      let addedCount = 0;
      for (const rawNote of data.notes) {
        if (rawNote.id && !currentIds.has(rawNote.id)) {
          newNotes.push({
            id: rawNote.id,
            title: rawNote.title || 'Untitled Note',
            content: rawNote.content || '',
            checklistItems: Array.isArray(rawNote.checklistItems) ? rawNote.checklistItems : [],
            type: rawNote.type === 'checklist' ? 'checklist' : 'standard',
            createdAt: rawNote.createdAt || Date.now(),
            updatedAt: rawNote.updatedAt || Date.now(),
            isPinned: Boolean(rawNote.isPinned),
            isArchived: Boolean(rawNote.isArchived),
            isDeleted: Boolean(rawNote.isDeleted),
            tags: Array.isArray(rawNote.tags) ? rawNote.tags : [],
            color: rawNote.color || 'default',
          });
          addedCount++;
        }
      }

      this.notesCache = newNotes;
      await this.storage.set(STORAGE_KEYS.NOTES, newNotes);

      // Merge tags if present
      if (Array.isArray(data.tags)) {
        const currentTags = await this.getTags();
        const tagMap = new Map(currentTags.map((t) => [t.name.toLowerCase(), t]));
        for (const t of data.tags) {
          if (t.name && !tagMap.has(t.name.toLowerCase())) {
            currentTags.push({
              id: t.id || `tag_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
              name: t.name,
              color: t.color || 'indigo',
            });
          }
        }
        this.tagsCache = currentTags;
        await this.storage.set(STORAGE_KEYS.TAGS, currentTags);
      }

      return { count: addedCount };
    } catch (e: any) {
      throw new Error(`Failed to import backup: ${e.message}`);
    }
  }

  public async resetAllData(): Promise<void> {
    await this.storage.clear();
    this.notesCache = null;
    this.settingsCache = null;
    this.tagsCache = null;
    await this.initialize();
  }
}

export const notesService = NotesService.getInstance();
