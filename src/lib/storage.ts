import { AssociationData } from '../types';

const STORAGE_KEY = 'masaha_association_v1';

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysKey(base: Date, offset: number): string {
  const d = new Date(base);
  d.setDate(base.getDate() + offset);
  return getTodayKey(d);
}

const ARABIC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export interface WeekDayInfo {
  key: string; // YYYY-MM-DD
  dayName: string;
  dayNumber: number;
  isToday: boolean;
}

/**
 * Returns the 7 days of the current week starting from Monday (matching the screenshot: الاثنين، الثلاثاء...)
 */
export function getCurrentWeekDays(): WeekDayInfo[] {
  const today = new Date();
  const todayKey = getTodayKey(today);
  const jsDay = today.getDay(); // 0=Sun, 1=Mon, ...
  const diffFromMonday = jsDay === 0 ? -6 : 1 - jsDay;

  const monday = new Date(today);
  monday.setDate(today.getDate() + diffFromMonday);

  const days: WeekDayInfo[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = getTodayKey(d);
    days.push({
      key,
      dayName: ARABIC_DAYS[d.getDay()],
      dayNumber: d.getDate(),
      isToday: key === todayKey,
    });
  }
  return days;
}

export function formatArabicFullDate(dateKey: string): string {
  const date = dateKey.length === 10 ? new Date(`${dateKey}T12:00:00`) : new Date(dateKey);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'الآن';
  if (mins < 60) return `منذ ${mins} د`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} س`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `منذ ${days} ي`;
  return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(new Date(iso));
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ع';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0][0]}${parts[1][0]}`;
}

export function createInitialAssociationData(): AssociationData {
  const now = new Date();
  const today = getTodayKey(now);

  return {
    info: {
      name: 'مساحة',
      description: 'جمعية مجتمعية تجمع الأعضاء لتنظيم الأنشطة والمبادرات والتواصل في مكان واحد.',
      city: '',
      currentMemberName: 'سارة المنصور',
      viewMode: 'manager',
    },
    // Start clean so the Home screen reflects the crisp calm empty state in the screenshot
    activities: [],
    members: [
      {
        id: 'm-2',
        name: 'سارة المنصور',
        role: 'admin',
        committee: 'لجنة الأنشطة والبرامج',
        phone: '',
        joinedAt: today,
      },
      {
        id: 'm-3',
        name: 'يوسف الزهراني',
        role: 'member',
        committee: 'لجنة الإعلام والتوثيق',
        phone: '',
        joinedAt: today,
      },
      {
        id: 'm-4',
        name: 'مريم العتيبي',
        role: 'volunteer',
        committee: 'المبادرات التطوعية',
        phone: '',
        joinedAt: today,
      },
    ],
    posts: [
      {
        id: 'p-1',
        authorName: 'سارة المنصور',
        category: 'announcement',
        content: 'أهلاً بكم جميعاً في مساحة الجمعية. يمكنكم متابعة أنشطة الأسبوع، تأكيد الحضور، ومشاركة اقتراحاتكم هنا مع بقية الأعضاء.',
        pinned: true,
        likes: 3,
        likedByMe: false,
        comments: [],
        createdAt: now.toISOString(),
      },
    ],
  };
}

export function createSampleActivities(memberIds: string[]): AssociationData['activities'] {
  const now = new Date();
  const weekDays = getCurrentWeekDays();
  const tomorrow = addDaysKey(now, 1);
  const nextWeekDate = addDaysKey(now, 10);
  const nextWeekDate2 = addDaysKey(now, 14);
  const firstTwo = memberIds.slice(0, 2);

  return [
    {
      id: generateId(),
      title: 'اجتماع تنسيق الأعضاء الأسبوعي',
      description: 'مراجعة أولويات الأسبوع وتوزيع المهام بين اللجان.',
      date: weekDays[Math.min(2, weekDays.length - 1)].key,
      time: '19:00',
      location: 'مقر الجمعية',
      category: 'meeting',
      attendeeIds: firstTwo,
      createdAt: now.toISOString(),
    },
    {
      id: generateId(),
      title: 'لقاء تعريفي للمتطوعين الجدد',
      description: 'التعريف بأهداف الجمعية وفرص المشاركة في المبادرات.',
      date: tomorrow,
      time: '17:30',
      location: 'قاعة الملتقى',
      category: 'event',
      attendeeIds: memberIds.slice(0, 3),
      createdAt: now.toISOString(),
    },
    {
      id: generateId(),
      title: 'ورشة عمل التخطيط للمبادرات المجتمعية',
      description: 'جلسة تفاعلية لاختيار مشاريع الفصل القادم وتحديد الجدول الزمني.',
      date: nextWeekDate,
      time: '18:00',
      location: 'المركز الثقافي',
      category: 'workshop',
      attendeeIds: firstTwo,
      createdAt: now.toISOString(),
    },
    {
      id: generateId(),
      title: 'حملة تطوعية لتنظيف الحديقة العامة',
      description: 'مشاركة مفتوحة لجميع الأعضاء والعائلات.',
      date: nextWeekDate2,
      time: '09:00',
      location: 'الحديقة المركزية',
      category: 'volunteer',
      attendeeIds: memberIds,
      createdAt: now.toISOString(),
    },
  ];
}

export function loadAssociationData(): AssociationData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialAssociationData();
      saveAssociationData(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AssociationData>;
    const isRemovedMember = (name: string) => {
      const normalized = name.trim();
      return normalized === 'أحمد بن علي' || normalized === 'احمد بن علي' || normalized === 'أحمد علي' || normalized === 'احمد علي';
    };

    const rawMembers = Array.isArray(parsed.members) ? parsed.members : [];
    const removedIds = new Set(
      rawMembers
        .filter((m) => m.id === 'm-1' || isRemovedMember(m.name))
        .map((m) => m.id)
    );
    const cleanedMembers = rawMembers.filter((m) => !removedIds.has(m.id));
    const fallbackName = cleanedMembers[0]?.name ?? 'عضو';

    const rawName = typeof parsed.info?.currentMemberName === 'string' ? parsed.info.currentMemberName : fallbackName;
    const cleanedCurrentName = isRemovedMember(rawName) ? fallbackName : rawName;

    const cleanedActivities = (Array.isArray(parsed.activities) ? parsed.activities : []).map((a) => ({
      ...a,
      attendeeIds: Array.isArray(a.attendeeIds)
        ? a.attendeeIds.filter((id) => !removedIds.has(id))
        : [],
    }));

    const cleanedPosts = (Array.isArray(parsed.posts) ? parsed.posts : [])
      .map((p) => ({
        ...p,
        authorName: isRemovedMember(p.authorName) ? fallbackName : p.authorName,
        comments: Array.isArray(p.comments)
          ? p.comments.filter((c) => !isRemovedMember(c.authorName))
          : [],
      }));

    const cleaned: AssociationData = {
      info: {
        name: typeof parsed.info?.name === 'string' && parsed.info.name.trim() ? parsed.info.name : 'مساحة',
        description: typeof parsed.info?.description === 'string' ? parsed.info.description : '',
        city: typeof parsed.info?.city === 'string' ? parsed.info.city : '',
        currentMemberName: cleanedCurrentName,
        viewMode: parsed.info?.viewMode === 'member' ? 'member' : 'manager',
      },
      activities: cleanedActivities,
      members: cleanedMembers,
      posts: cleanedPosts,
    };

    if (removedIds.size > 0 || isRemovedMember(rawName)) {
      saveAssociationData(cleaned);
    }

    return cleaned;
  } catch {
    return createInitialAssociationData();
  }
}

export function saveAssociationData(data: AssociationData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportAssociationJson(data: AssociationData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `masaha-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedAssociation(raw: string): AssociationData | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AssociationData>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.activities) ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.posts)
    ) {
      return null;
    }
    return {
      info: {
        name: typeof parsed.info?.name === 'string' && parsed.info.name.trim() ? parsed.info.name : 'مساحة',
        description: typeof parsed.info?.description === 'string' ? parsed.info.description : '',
        city: typeof parsed.info?.city === 'string' ? parsed.info.city : '',
        currentMemberName:
          typeof parsed.info?.currentMemberName === 'string' ? parsed.info.currentMemberName : 'عضو',
        viewMode: parsed.info?.viewMode === 'member' ? 'member' : 'manager',
      },
      activities: parsed.activities,
      members: parsed.members,
      posts: parsed.posts,
    };
  } catch {
    return null;
  }
}
