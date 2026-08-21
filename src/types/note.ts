export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  order: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  checklistItems?: ChecklistItem[];
  type: 'standard' | 'checklist';
  createdAt: number;
  updatedAt: number;
  isPinned: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  tags: string[];
  color?: string; // Material 3 tonal accent key (e.g. 'default', 'coral', 'amber', 'emerald', 'sky', 'indigo', 'rose')
}

export type ViewMode = 'all' | 'pinned' | 'recent' | 'archive' | 'trash' | 'tag' | 'search';

export type DisplayLayout = 'grid' | 'list';

export type ThemeMode = 'system' | 'light' | 'dark';

export type FontSizeOption = 'compact' | 'normal' | 'large';

export interface AppSettings {
  theme: ThemeMode;
  fontSize: FontSizeOption;
  defaultView: DisplayLayout;
  confirmDelete: boolean;
  hasCompletedOnboarding: boolean;
  sortBy: 'updatedAt' | 'createdAt' | 'title';
  sortOrder: 'desc' | 'asc';
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface NoteFilterOptions {
  viewMode: ViewMode;
  selectedTag?: string;
  searchQuery?: string;
  onlyPinned?: boolean;
}
