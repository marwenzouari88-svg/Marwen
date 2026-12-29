import { CalendarDays, Clock, MapPin, Plus, Users } from 'lucide-react';
import { ACTIVITY_CATEGORIES, Activity, Member } from '../types';
import { formatArabicFullDate, getCurrentWeekDays } from '../lib/storage';

interface HomeViewProps {
  activities: Activity[];
  members: Member[];
  isManager: boolean;
  onAddActivityOnDate: (dateKey?: string) => void;
  onOpenActivity: (activity: Activity) => void;
}

export function HomeView({
  activities,
  members,
  isManager,
  onAddActivityOnDate,
  onOpenActivity,
}: HomeViewProps) {
  const weekDays = getCurrentWeekDays();
  const weekKeys = new Set(weekDays.map((d) => d.key));
  const lastWeekDayKey = weekDays[weekDays.length - 1].key;

  const upcomingAfterWeek = activities
    .filter((act) => act.date > lastWeekDayKey && !weekKeys.has(act.date))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  return (
    <div className="space-y-8 animate-gentle-up">
      {/* Page Title */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[30px] sm:text-[34px] font-bold leading-tight text-[#F3F5F3]">
          الرئيسية
        </h1>
        {isManager && (
          <button
            type="button"
            onClick={() => onAddActivityOnDate(weekDays.find((d) => d.isToday)?.key)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C211C] hover:bg-[#223624] border border-[#2C332C] text-[13px] font-medium text-[#E4EAE4] hover:text-[#86E096] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>عمل جديد</span>
          </button>
        )}
      </div>

      {/* This Week's Activities */}
      <section className="space-y-4">
        <h2 className="text-[19px] sm:text-[21px] font-semibold text-[#F1F4F1]">
          أنشطة هذا الأسبوع
        </h2>

        <div className="week-scroll -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto pb-3">
          <div className="flex lg:grid lg:grid-cols-7 gap-3 min-w-max lg:min-w-0">
            {weekDays.map((day) => {
              const dayActivities = activities
                .filter((a) => a.date === day.key)
                .sort((a, b) => a.time.localeCompare(b.time));

              return (
                <div
                  key={day.key}
                  className="w-[215px] sm:w-[235px] lg:w-auto flex flex-col gap-2.5 shrink-0"
                >
                  {/* Day Header Pill */}
                  <button
                    type="button"
                    onClick={() => onAddActivityOnDate(day.key)}
                    title={`إضافة نشاط يوم ${day.dayName}`}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors cursor-pointer text-[14.5px] ${
                      day.isToday
                        ? 'bg-[#223624] text-[#7BD98B] font-semibold border border-[#2E4A31]'
                        : 'bg-[#1D201D] text-[#D8DDD8] hover:bg-[#242824] border border-[#282C28]'
                    }`}
                  >
                    <span>{day.dayName}</span>
                    <span
                      className={`font-mono-num text-[14px] ${
                        day.isToday ? 'text-[#7BD98B]' : 'text-[#9FA69F]'
                      }`}
                    >
                      {day.dayNumber}
                    </span>
                  </button>

                  {/* Day Activities Card or Empty State */}
                  {dayActivities.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAddActivityOnDate(day.key)}
                      className="w-full min-h-[62px] px-4 py-4 rounded-xl bg-[#181B18] hover:bg-[#1E221E] border border-[#252925] text-[14px] text-[#9EA59E] hover:text-[#D5DBD5] transition-colors cursor-pointer flex items-center justify-center"
                    >
                      لا أنشطة
                    </button>
                  ) : (
                    <div className="space-y-2">
                      {dayActivities.map((act) => (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => onOpenActivity(act)}
                          className="w-full text-right p-3.5 rounded-xl bg-[#181B18] hover:bg-[#202620] border border-[#2A302A] transition-colors cursor-pointer space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#7BD98B]">
                            <span>{ACTIVITY_CATEGORIES[act.category]}</span>
                            <span className="font-mono-num text-[#9EA59E]">{act.time}</span>
                          </div>
                          <div className="text-[14px] font-medium text-[#F1F4F1] line-clamp-2 leading-[1.45]">
                            {act.title}
                          </div>
                          {act.location && (
                            <div className="flex items-center gap-1 text-[11.5px] text-[#8E968E] truncate">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{act.location}</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming Activities Container */}
      <section className="space-y-4 pt-2">
        <h2 className="text-[19px] sm:text-[21px] font-semibold text-[#F1F4F1]">
          الأنشطة القادمة
        </h2>

        {upcomingAfterWeek.length === 0 ? (
          <div className="rounded-2xl border border-[#272B27] bg-[#151815] px-6 py-16 sm:py-20 flex flex-col items-center justify-center text-center gap-3">
            <CalendarDays className="w-11 h-11 text-[#8E968E]" strokeWidth={1.6} />
            <h3 className="text-[17px] font-semibold text-[#F1F4F1] mt-1">
              لا أنشطة قادمة
            </h3>
            <p className="text-[14.5px] text-[#8E968E] max-w-[38ch] leading-[1.6]">
              الأنشطة المجدولة بعد هذا الأسبوع تظهر هنا.
            </p>
            {isManager && (
              <button
                type="button"
                onClick={() => onAddActivityOnDate()}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#303830] bg-[#1B201B] hover:bg-[#223624] text-[13px] text-[#DCE2DC] hover:text-[#86E096] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>جدولة نشاط</span>
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#272B27] bg-[#151815] divide-y divide-[#232823] overflow-hidden">
            {upcomingAfterWeek.map((act) => {
              const attendeeCount = act.attendeeIds.filter((id) =>
                members.some((m) => m.id === id)
              ).length;

              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onOpenActivity(act)}
                  className="w-full text-right px-5 py-4 hover:bg-[#1B1F1B] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#8E968E]">
                      <span className="text-[#7BD98B]">{ACTIVITY_CATEGORIES[act.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatArabicFullDate(act.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <Clock className="w-3 h-3" />
                        {act.time}
                      </span>
                    </div>
                    <h3 className="text-[16px] font-semibold text-[#F1F4F1] truncate">
                      {act.title}
                    </h3>
                    {act.location && (
                      <div className="flex items-center gap-1.5 text-[13px] text-[#8E968E]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{act.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[12.5px] text-[#9FA69F] shrink-0">
                    <Users className="w-4 h-4 text-[#7BD98B]" strokeWidth={1.75} />
                    <span className="tabular-nums">{attendeeCount} مؤكد</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
