import { useMemo, useState } from 'react';
import { CalendarDays, Check, Clock, MapPin, Plus, Search, Sparkles, Trash2, Users } from 'lucide-react';
import { ACTIVITY_CATEGORIES, Activity, Member } from '../types';
import { formatArabicFullDate, getCurrentWeekDays, getTodayKey } from '../lib/storage';

type ActivityFilter = 'all' | 'week' | 'upcoming' | 'past';

interface ActivitiesViewProps {
  activities: Activity[];
  members: Member[];
  currentMemberId: string;
  isManager: boolean;
  onAddActivity: () => void;
  onEditActivity: (activity: Activity) => void;
  onToggleAttendance: (activityId: string, memberId: string) => void;
  onToggleTaskComplete: (activityId: string, memberId: string) => void;
  onDeleteActivity: (activityId: string) => void;
  onLoadSampleActivities: () => void;
}

export function ActivitiesView({
  activities,
  members,
  currentMemberId,
  isManager,
  onAddActivity,
  onEditActivity,
  onToggleAttendance,
  onToggleTaskComplete,
  onDeleteActivity,
  onLoadSampleActivities,
}: ActivitiesViewProps) {
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const todayKey = getTodayKey();
  const weekKeys = useMemo(() => new Set(getCurrentWeekDays().map((d) => d.key)), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...activities]
      .filter((act) => {
        if (filter === 'week' && !weekKeys.has(act.date)) return false;
        if (filter === 'upcoming' && act.date < todayKey) return false;
        if (filter === 'past' && act.date >= todayKey) return false;
        if (!q) return true;
        return (
          act.title.toLowerCase().includes(q) ||
          act.location.toLowerCase().includes(q) ||
          act.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [activities, filter, query, todayKey, weekKeys]);

  return (
    <div className="space-y-6 animate-gentle-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-bold text-[#F3F5F3]">
            الأنشطة
          </h1>
          <p className="text-[14px] text-[#8E968E] mt-1 tabular-nums">
            {activities.length} {activities.length === 1 ? 'نشاط مسجّل' : 'أنشطة مسجّلة'}
          </p>
        </div>

        {isManager && (
          <button
            type="button"
            onClick={onAddActivity}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#223624] hover:bg-[#2A442C] border border-[#325135] text-[#84E394] text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            <span>إضافة عمل / نشاط</span>
          </button>
        )}
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-full bg-[#181B18] border border-[#262B26] overflow-x-auto max-w-full">
          {[
            { key: 'all' as const, label: 'الكل' },
            { key: 'week' as const, label: 'هذا الأسبوع' },
            { key: 'upcoming' as const, label: 'القادمة' },
            { key: 'past' as const, label: 'السابقة' },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-full text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                  active
                    ? 'bg-[#223624] text-[#84E394] font-semibold'
                    : 'text-[#9BA29B] hover:text-[#F1F4F1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#7D857D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن نشاط أو مكان..."
            className="w-full pr-10 pl-4 py-2.5 rounded-full bg-[#181B18] border border-[#282D28] text-[14px] text-[#F1F4F1] placeholder:text-[#7D857D] focus:border-[#4C7A52] outline-none"
          />
        </div>
      </div>

      {/* Activities List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#272B27] bg-[#151815] px-6 py-16 flex flex-col items-center justify-center text-center gap-3">
          <CalendarDays className="w-11 h-11 text-[#8E968E]" strokeWidth={1.6} />
          <h2 className="text-[17px] font-semibold text-[#F1F4F1]">
            {activities.length === 0 ? 'لا توجد أنشطة بعد' : 'لا توجد نتائج مطابقة'}
          </h2>
          <p className="text-[14px] text-[#8E968E] max-w-[40ch] leading-[1.6]">
            {activities.length === 0
              ? 'أضف أول نشاط للجمعية ليظهر في جدول الأسبوع والأنشطة القادمة، أو جرّب أمثلة جاهزة.'
              : 'غيّر كلمة البحث أو الفلتر لعرض أنشطة أخرى.'}
          </p>
          {activities.length === 0 && isManager && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
              <button
                type="button"
                onClick={onAddActivity}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#223624] border border-[#325135] text-[#84E394] text-[13.5px] font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>جدولة نشاط</span>
              </button>
              <button
                type="button"
                onClick={onLoadSampleActivities}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#2E342E] bg-[#1A1E1A] text-[#C8CFC8] hover:text-white text-[13.5px] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>إضافة أنشطة تجريبية</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((act) => {
            const attending = act.attendeeIds.includes(currentMemberId);
            const validCount = act.attendeeIds.filter((id) =>
              members.some((m) => m.id === id)
            ).length;
            const isConfirming = confirmDeleteId === act.id;

            return (
              <article
                key={act.id}
                className="rounded-2xl border border-[#282D28] bg-[#171A17] p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 text-[12.5px] text-[#8E968E]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[#7BD98B] font-medium">
                        {ACTIVITY_CATEGORIES[act.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatArabicFullDate(act.date)}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono-num text-[#B0B7B0]">
                      <Clock className="w-3.5 h-3.5" />
                      {act.time}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditActivity(act)}
                    className="block text-right w-full cursor-pointer group"
                  >
                    <h3 className="text-[18px] font-semibold text-[#F3F5F3] group-hover:text-[#84E394] transition-colors">
                      {act.title}
                    </h3>
                    {act.description && (
                      <p className="mt-1.5 text-[14px] text-[#9EA59E] leading-[1.6] line-clamp-2">
                        {act.description}
                      </p>
                    )}
                  </button>

                  {act.location && (
                    <div className="flex items-center gap-1.5 text-[13px] text-[#8E968E]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{act.location}</span>
                    </div>
                  )}

                  {(act.assignedMemberIds?.length ?? 0) > 0 && (
                    <div className="text-[12.5px] text-[#A2ABA2] pt-1">
                      المكلّفون:{' '}
                      <span className="text-[#D8E0D8]">
                        {act.assignedMemberIds
                          ?.map((id) => members.find((m) => m.id === id)?.name)
                          .filter(Boolean)
                          .join('، ')}
                      </span>
                      {' · '}
                      <span className="text-[#7BD98B] tabular-nums">
                        أنجز {(act.completedByIds ?? []).length}/{act.assignedMemberIds?.length ?? 0}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#242924]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleAttendance(act.id, currentMemberId)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                        attending
                          ? 'bg-[#223624] border border-[#365739] text-[#84E394]'
                          : 'bg-[#202420] border border-[#2E342E] text-[#D8DDD8] hover:border-[#496A4D]'
                      }`}
                    >
                      {attending && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                      <span>{attending ? 'حضور مؤكد' : 'تأكيد الحضور'}</span>
                    </button>

                    {(act.assignedMemberIds?.length ?? 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => onToggleTaskComplete(act.id, currentMemberId)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                          (act.completedByIds ?? []).includes(currentMemberId)
                            ? 'bg-white text-[#121412]'
                            : 'bg-[#1F2C2B] border border-[#34504D] text-[#9CE3DA]'
                        }`}
                      >
                        {(act.completedByIds ?? []).includes(currentMemberId) && (
                          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        )}
                        <span>
                          {(act.completedByIds ?? []).includes(currentMemberId)
                            ? 'تم الإنجاز'
                            : 'تحديد كمنجز'}
                        </span>
                      </button>
                    )}

                    <span className="inline-flex items-center gap-1 text-[12.5px] text-[#959C95] tabular-nums pr-1">
                      <Users className="w-3.5 h-3.5" />
                      {validCount}
                    </span>
                  </div>

                  {isManager && (
                    isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteActivity(act.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#A83830] text-white text-[12px] font-medium cursor-pointer"
                        >
                          حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-full border border-[#323832] text-[12px] text-[#B0B7B0] cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(act.id)}
                        aria-label="حذف النشاط"
                        className="p-2 rounded-full text-[#7D857D] hover:text-[#EA7E75] transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
