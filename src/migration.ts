import {
  CURRENT_SCHEMA_VERSION,
  type AppDataV2,
  type DashboardWidgetConfig,
  type KeyboardShortcutsConfig,
  type ReminderSettings,
  type SubjectItem,
  type ThemeConfig,
} from './types';
import { idbGetAll, idbPut } from './extendedDB';
import { getLocalDateString } from './dateUtils';

export const APP_STORAGE_KEY = 'belajarku_app_data';
export const PRE_MIGRATION_BACKUP_KEY = 'belajarku_pre_migration_backup';
export const CORRUPT_QUARANTINE_PREFIX = 'belajarku_corrupt_quarantine_';

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  mode: 'dark',
  preset: 'indigo',
  customColors: {
    primary: '#4f46e5',
    secondary: '#7c3aed',
    accent: '#f59e0b',
  },
};

export const DEFAULT_DASHBOARD_WIDGETS: DashboardWidgetConfig[] = [
  { id: 'total_hours', visible: true, order: 1 },
  { id: 'total_questions', visible: true, order: 2 },
  { id: 'total_to', visible: true, order: 3 },
  { id: 'avg_utbk', visible: true, order: 4 },
  { id: 'total_inten', visible: false, order: 5 },
  { id: 'streak', visible: true, order: 6 },
  { id: 'daily_goal', visible: true, order: 7 },
  { id: 'material_progress', visible: true, order: 8 },
  { id: 'today_reviews', visible: true, order: 9 },
  { id: 'next_schedule', visible: true, order: 10 },
  { id: 'recent_achievements', visible: true, order: 11 },
  { id: 'weekly_stats', visible: true, order: 12 },
  { id: 'learning_recommendations', visible: true, order: 13 },
];

export const DEFAULT_SHORTCUTS_CONFIG: KeyboardShortcutsConfig = {
  enabled: true,
  bindings: [
    { id: 'global_search', label: 'Buka Global Search', keys: 'Mod+K', enabled: true },
    { id: 'quick_note', label: 'Buat Quick Note', keys: 'Mod+N', enabled: true },
    { id: 'save_form', label: 'Simpan Form Aktif', keys: 'Mod+S', enabled: true },
    { id: 'close_modal', label: 'Tutup Modal / Overlay', keys: 'Escape', enabled: true },
    { id: 'focus_mode', label: 'Buka Focus Mode', keys: 'Mod+Shift+F', enabled: true },
    { id: 'smart_planner', label: 'Buka Smart Study Planner', keys: 'Mod+Shift+P', enabled: true },
    { id: 'smart_revision', label: 'Buka Smart Revision', keys: 'Mod+Shift+R', enabled: true },
  ],
};

export const DEFAULT_HIERARCHY: Record<string, string[]> = {
  'Penalaran Umum (PU)': ['Logika Deduktif', 'Logika Induktif', 'Penalaran Kuantitatif'],
  'Pemahaman Bacaan & Menulis (PBM)': ['Ejaan & PUEBI', 'Kalimat Efektif', 'Kepaduan Paragraf'],
  'Pengetahuan & Pemahaman Umum (PPU)': ['Makna Kata', 'Ide Pokok', 'Hubungan Antargagasan'],
  'Pengetahuan Kuantitatif (PK)': ['Bilangan', 'Aljabar Dasar', 'Geometri Dasar', 'Data & Peluang'],
  'Literasi Bahasa Indonesia': [
    'Ide Pokok',
    'Kesimpulan',
    'Hubungan Antargagasan',
    'Makna Kata',
    'Analisis Teks',
    'Inferensi',
  ],
  'Literasi Bahasa Inggris': [
    'Main Idea',
    'Vocabulary',
    'Inference',
    'Text Structure',
    "Author's Purpose",
    'Detail Information',
  ],
  'Penalaran Matematika': [
    'Aljabar',
    'Persamaan dan Pertidaksamaan',
    'Fungsi',
    'Statistika',
    'Peluang',
    'Geometri',
    'Perbandingan',
    'Aritmetika',
  ],
};

export interface MigrationResult {
  data: AppDataV2;
  migrated: boolean;
  fromVersion: number;
  toVersion: number;
  status: 'fresh' | 'up_to_date' | 'migrated' | 'parse_error' | 'validation_failed';
  errorMessage?: string;
}

export function createDefaultAppDataV2(
  defaultSubjects: SubjectItem[],
  defaultReminder: ReminderSettings,
): AppDataV2 {
  const savedThemeMode = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    migrationHistory: [],
    profile: { name: '', univ: '', major: '', targetScore: 700, motivation: '', logoB64: '' },
    subjects: [...defaultSubjects],
    customAchievements: [],
    studyLogs: [],
    plannerTasks: [],
    todoItems: [],
    mistakes: [],
    toLogs: [],
    unlockedAchievements: [],
    reminderSettings: { ...defaultReminder },
    themeConfig: {
      ...DEFAULT_THEME_CONFIG,
      mode: savedThemeMode,
    },
    plannerConfig: {
      configured: false,
      dailyTargetMinutes: 90,
      weeklyTargetMinutes: 540,
      availableDays: [1, 2, 3, 4, 5, 6],
      startTime: '16:00',
      endTime: '20:00',
      breakMinutes: 10,
      prioritySubjects: [],
      prioritySubtests: [],
      materialTargetDate: '',
      examTargetDate: '2027-05-01',
      tryoutDays: [6],
      evaluationDay: 0,
      preference: 'weakness_first',
    },
    studyPlans: [],
    materials: [],
    materialSubjectsHierarchy: { ...DEFAULT_HIERARCHY },
    revisions: [],
    revisionConfig: {
      initialIntervals: {
        belum_paham: 1,
        sulit_mengingat: 1,
        cukup_mengingat: 3,
        sudah_lancar: 7,
      },
    },
    quickNotes: [],
    formulas: [],
    bookmarks: [],
    dailyGoalConfig: {
      defaultTargets: {
        studyMinutes: 90,
        questionsCount: 25,
        materialsCount: 1,
        sessionsCount: 2,
        reviewsCount: 1,
        bookPagesCount: 10,
      },
      perDayOverrides: {},
      enabledMetrics: ['studyMinutes', 'questionsCount', 'materialsCount', 'reviewsCount'],
      dailyReviewCompletions: {},
      dailyPagesOverrides: {},
    },
    checklists: [],
    resources: [],
    dashboardConfig: {
      widgets: DEFAULT_DASHBOARD_WIDGETS.map((w) => ({ ...w })),
    },
    shortcutConfig: {
      enabled: DEFAULT_SHORTCUTS_CONFIG.enabled,
      bindings: DEFAULT_SHORTCUTS_CONFIG.bindings.map((b) => ({ ...b })),
    },
    recycleBinConfig: {
      retentionDays: 30,
      autoBackupSchedule: 'weekly',
    },
    extendedNotifConfig: {
      features: {
        dailyStudy: true,
        smartPlanner: true,
        smartRevision: true,
        dailyGoal: true,
        checklistDeadline: true,
        tryoutSchedule: true,
        reviewCalendar: true,
        weeklyEvaluation: true,
      },
      bannerEnabled: true,
      vibrationEnabled: true,
      minGapMinutes: 15,
      priorityOrder: 'high_first',
      dispatchedIds: {},
    },
    targetSimDraft: {
      simulatedTargetScore: 700,
      growthAssumption: 'historical',
    },
  };
}

export function validateMigratedData(migrated: AppDataV2, source: any): boolean {
  if (!migrated || typeof migrated !== 'object') return false;
  if (migrated.schemaVersion !== CURRENT_SCHEMA_VERSION) return false;
  if (!migrated.profile || typeof migrated.profile !== 'object') return false;
  if (!Array.isArray(migrated.studyLogs)) return false;
  if (!Array.isArray(migrated.mistakes)) return false;
  if (!Array.isArray(migrated.toLogs)) return false;
  if (!Array.isArray(migrated.unlockedAchievements)) return false;
  if (!Array.isArray(migrated.plannerTasks)) return false;
  if (!Array.isArray(migrated.todoItems)) return false;

  // Pastikan jumlah item lama tidak berkurang
  if (Array.isArray(source?.studyLogs) && migrated.studyLogs.length !== source.studyLogs.length) return false;
  if (Array.isArray(source?.mistakes) && migrated.mistakes.length !== source.mistakes.length) return false;
  if (Array.isArray(source?.toLogs) && migrated.toLogs.length !== source.toLogs.length) return false;
  if (
    Array.isArray(source?.unlockedAchievements) &&
    migrated.unlockedAchievements.length !== source.unlockedAchievements.length
  ) {
    return false;
  }
  return true;
}

let pendingBackupRecord: { id: string; fromVersion: number; rawJson: string; createdAt: string } | null = null;

export function runSafeMigration(
  defaultSubjects: SubjectItem[],
  defaultReminder: ReminderSettings,
): MigrationResult {
  const defaults = createDefaultAppDataV2(defaultSubjects, defaultReminder);
  const raw = localStorage.getItem(APP_STORAGE_KEY);

  if (!raw) {
    return {
      data: defaults,
      migrated: false,
      fromVersion: CURRENT_SCHEMA_VERSION,
      toVersion: CURRENT_SCHEMA_VERSION,
      status: 'fresh',
    };
  }

  let parsed: any = null;
  try {
    parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Root JSON bukan object');
    }
  } catch (err: any) {
    // Karantina salinan korup tanpa menghapus belajarku_app_data
    try {
      localStorage.setItem(`${CORRUPT_QUARANTINE_PREFIX}${Date.now()}`, raw);
    } catch {
      // Abaikan jika kuota penuh
    }
    return {
      data: defaults,
      migrated: false,
      fromVersion: 1,
      toVersion: CURRENT_SCHEMA_VERSION,
      status: 'parse_error',
      errorMessage: err?.message || 'Gagal mem-parsing belajarku_app_data',
    };
  }

  const prevVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;

  // Langkah 3: Buat backup sebelum migrasi jika naik versi
  if (prevVersion < CURRENT_SCHEMA_VERSION) {
    const backupPayload = {
      id: `pre_mig_v${prevVersion}_to_v${CURRENT_SCHEMA_VERSION}_${Date.now()}`,
      fromVersion: prevVersion,
      rawJson: raw,
      createdAt: new Date().toISOString(),
    };
    pendingBackupRecord = backupPayload;
    try {
      localStorage.setItem(PRE_MIGRATION_BACKUP_KEY, JSON.stringify(backupPayload));
    } catch {
      // Jika localStorage penuh, akan disimpan di BelajarkuExtendedDB saat persistMigrationBackupIfNeeded()
    }
  }

  // Langkah 4 & 5: Tambahkan properti baru sambil mempertahankan seluruh properti lama
  const migrated: AppDataV2 = {
    ...parsed,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    migrationHistory: Array.isArray(parsed.migrationHistory) ? parsed.migrationHistory : [],
    profile: { ...defaults.profile, ...(parsed.profile || {}) },
    subjects:
      Array.isArray(parsed.subjects) && parsed.subjects.length > 0 ? parsed.subjects : [...defaultSubjects],
    customAchievements: Array.isArray(parsed.customAchievements) ? parsed.customAchievements : [],
    studyLogs: Array.isArray(parsed.studyLogs) ? parsed.studyLogs : [],
    plannerTasks: Array.isArray(parsed.plannerTasks) ? parsed.plannerTasks : [],
    todoItems: Array.isArray(parsed.todoItems) ? parsed.todoItems : [],
    mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    toLogs: Array.isArray(parsed.toLogs) ? parsed.toLogs : [],
    unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
    reminderSettings: { ...defaultReminder, ...(parsed.reminderSettings || {}) },
    themeConfig: {
      ...defaults.themeConfig,
      ...(parsed.themeConfig || {}),
      mode:
        parsed.themeConfig?.mode ||
        (localStorage.getItem('theme') === 'light' ? 'light' : 'dark'),
      customColors: {
        ...defaults.themeConfig.customColors,
        ...(parsed.themeConfig?.customColors || {}),
      },
    },
    plannerConfig: { ...defaults.plannerConfig, ...(parsed.plannerConfig || {}) },
    studyPlans: Array.isArray(parsed.studyPlans) ? parsed.studyPlans : [],
    materials: Array.isArray(parsed.materials) ? parsed.materials : [],
    materialSubjectsHierarchy: {
      ...defaults.materialSubjectsHierarchy,
      ...(parsed.materialSubjectsHierarchy || {}),
    },
    revisions: Array.isArray(parsed.revisions) ? parsed.revisions : [],
    revisionConfig: {
      initialIntervals: {
        ...defaults.revisionConfig.initialIntervals,
        ...(parsed.revisionConfig?.initialIntervals || {}),
      },
    },
    quickNotes: Array.isArray(parsed.quickNotes) ? parsed.quickNotes : [],
    formulas: Array.isArray(parsed.formulas) ? parsed.formulas : [],
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    dailyGoalConfig: {
      ...defaults.dailyGoalConfig,
      ...(parsed.dailyGoalConfig || {}),
      defaultTargets: {
        ...defaults.dailyGoalConfig.defaultTargets,
        ...(parsed.dailyGoalConfig?.defaultTargets || {}),
      },
    },
    checklists: Array.isArray(parsed.checklists) ? parsed.checklists : [],
    resources: Array.isArray(parsed.resources) ? parsed.resources : [],
    dashboardConfig: parsed.dashboardConfig?.widgets
      ? parsed.dashboardConfig
      : defaults.dashboardConfig,
    shortcutConfig: parsed.shortcutConfig?.bindings
      ? parsed.shortcutConfig
      : defaults.shortcutConfig,
    recycleBinConfig: { ...defaults.recycleBinConfig, ...(parsed.recycleBinConfig || {}) },
    extendedNotifConfig: {
      ...defaults.extendedNotifConfig,
      ...(parsed.extendedNotifConfig || {}),
      features: {
        ...defaults.extendedNotifConfig.features,
        ...(parsed.extendedNotifConfig?.features || {}),
      },
    },
    targetSimDraft: {
      simulatedTargetScore:
        parsed.targetSimDraft?.simulatedTargetScore ?? parsed.profile?.targetScore ?? 700,
      growthAssumption: parsed.targetSimDraft?.growthAssumption ?? 'historical',
    },
  };

  // Langkah 6: Validasi hasil migrasi
  if (!validateMigratedData(migrated, parsed)) {
    // Langkah 7: Jangan hapus data lama apabila migrasi gagal
    return {
      data: parsed as AppDataV2,
      migrated: false,
      fromVersion: prevVersion,
      toVersion: prevVersion,
      status: 'validation_failed',
      errorMessage: 'Validasi integritas data pasca-migrasi gagal; data lama dipertahankan.',
    };
  }

  if (prevVersion < CURRENT_SCHEMA_VERSION) {
    migrated.migrationHistory = [
      ...(migrated.migrationHistory || []),
      {
        fromVersion: prevVersion,
        toVersion: CURRENT_SCHEMA_VERSION,
        migratedAt: new Date().toISOString(),
        success: true,
        backupKey: pendingBackupRecord?.id,
      },
    ];
    try {
      localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(migrated));
    } catch {
      // Tetap kembalikan hasil valid di memori jika kuota penuh
    }
    return {
      data: migrated,
      migrated: true,
      fromVersion: prevVersion,
      toVersion: CURRENT_SCHEMA_VERSION,
      status: 'migrated',
    };
  }

  return {
    data: migrated,
    migrated: false,
    fromVersion: prevVersion,
    toVersion: CURRENT_SCHEMA_VERSION,
    status: 'up_to_date',
  };
}

export async function persistPendingMigrationBackup(): Promise<void> {
  if (!pendingBackupRecord) return;
  const ok = await idbPut('migrationBackups', pendingBackupRecord);
  if (ok) {
    pendingBackupRecord = null;
  }
}

export async function createManualSafetyBackup(label = 'manual'): Promise<string | null> {
  const raw = localStorage.getItem(APP_STORAGE_KEY);
  if (!raw) return null;
  let parsedVersion = 1;
  try {
    const p = JSON.parse(raw);
    parsedVersion = typeof p.schemaVersion === 'number' ? p.schemaVersion : 1;
  } catch {
    // keep 1
  }
  const record = {
    id: `backup_${label}_${getLocalDateString()}_${Date.now()}`,
    fromVersion: parsedVersion,
    rawJson: raw,
    createdAt: new Date().toISOString(),
  };
  await idbPut('migrationBackups', record);
  try {
    localStorage.setItem(PRE_MIGRATION_BACKUP_KEY, JSON.stringify(record));
  } catch {
    // fallback ke IDB saja jika penuh
  }
  return record.id;
}

export async function getAvailableMigrationBackups(): Promise<
  Array<{ id: string; fromVersion: number; rawJson: string; createdAt: string }>
> {
  const idbItems = await idbGetAll<{
    id: string;
    fromVersion: number;
    rawJson: string;
    createdAt: string;
  }>('migrationBackups');
  const lsRaw = localStorage.getItem(PRE_MIGRATION_BACKUP_KEY);
  const map = new Map<string, { id: string; fromVersion: number; rawJson: string; createdAt: string }>();
  idbItems.forEach((item) => map.set(item.id, item));
  if (lsRaw) {
    try {
      const parsed = JSON.parse(lsRaw);
      if (parsed?.id && parsed?.rawJson && !map.has(parsed.id)) {
        map.set(parsed.id, parsed);
      }
    } catch {
      // ignore
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

/**
 * Langkah 8: Mekanisme rollback aman ke backup sebelum migrasi / snapshot terpilih.
 */
export async function rollbackToBackup(backupId?: string): Promise<{ success: boolean; message: string }> {
  const backups = await getAvailableMigrationBackups();
  if (backups.length === 0) {
    return { success: false, message: 'Tidak ada backup migrasi yang tersedia untuk rollback.' };
  }
  const target = backupId ? backups.find((b) => b.id === backupId) : backups[0];
  if (!target || !target.rawJson) {
    return { success: false, message: 'Backup target tidak ditemukan.' };
  }

  // Validasi JSON backup sebelum menimpa
  try {
    const parsedTarget = JSON.parse(target.rawJson);
    if (!parsedTarget || typeof parsedTarget !== 'object') {
      return { success: false, message: 'Format backup tidak valid.' };
    }
  } catch {
    return { success: false, message: 'File backup korup dan tidak bisa dipulihkan.' };
  }

  // Simpan kondisi saat ini sebelum rollback agar tidak pernah kehilangan data
  const currentRaw = localStorage.getItem(APP_STORAGE_KEY);
  if (currentRaw) {
    await idbPut('migrationBackups', {
      id: `before_rollback_${Date.now()}`,
      fromVersion: CURRENT_SCHEMA_VERSION,
      rawJson: currentRaw,
      createdAt: new Date().toISOString(),
    });
  }

  localStorage.setItem(APP_STORAGE_KEY, target.rawJson);
  return { success: true, message: `Rollback ke backup (${target.createdAt}) berhasil.` };
}
