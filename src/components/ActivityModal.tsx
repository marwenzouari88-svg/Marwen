import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { ACTIVITY_CATEGORIES, Activity, ActivityCategory, Member } from '../types';
import { getTodayKey } from '../lib/storage';

interface ActivityModalProps {
  isOpen: boolean;
  activity: Activity | null;
  defaultDate?: string;
  members: Member[];
  isManager: boolean;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    category: ActivityCategory;
    attendeeIds: string[];
    assignedMemberIds: string[];
    completedByIds: string[];
  }) => void;
  onDelete?: (id: string) => void;
}

export function ActivityModal({
  isOpen,
  activity,
  defaultDate,
  members,
  isManager,
  onClose,
  onSave,
  onDelete,
}: ActivityModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayKey());
  const [time, setTime] = useState('18:00');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('meeting');
  const [attendeeIds, setAttendeeIds] = useState<string[]>([]);
  const [assignedMemberIds, setAssignedMemberIds] = useState<string[]>([]);
  const [completedByIds, setCompletedByIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    if (activity) {
      setTitle(activity.title);
      setDescription(activity.description);
      setDate(activity.date);
      setTime(activity.time);
      setLocation(activity.location);
      setCategory(activity.category);
      setAttendeeIds(activity.attendeeIds);
      setAssignedMemberIds(activity.assignedMemberIds ?? []);
      setCompletedByIds(activity.completedByIds ?? []);
    } else {
      setTitle('');
      setDescription('');
      setDate(defaultDate || getTodayKey());
      setTime('18:00');
      setLocation('');
      setCategory('meeting');
      setAttendeeIds([]);
      setAssignedMemberIds([]);
      setCompletedByIds([]);
    }
  }, [isOpen, activity, defaultDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleAttendee = (memberId: string) => {
    setAttendeeIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const toggleAssigned = (memberId: string) => {
    setAssignedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isManager) {
      onClose();
      return;
    }
    if (!title.trim() || !date) return;
    onSave({
      id: activity?.id,
      title: title.trim(),
      description: description.trim(),
      date,
      time: time || '18:00',
      location: location.trim(),
      category,
      attendeeIds,
      assignedMemberIds,
      completedByIds: completedByIds.filter((id) => assignedMemberIds.includes(id) || id === 'me'),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#181B18] border border-[#2C322C] shadow-2xl animate-gentle-up"
      >
        <div className="w-10 h-1 rounded-full bg-[#363D36] mx-auto mt-3 sm:hidden" />

        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#252A25]">
          <h2 id="activity-modal-title" className="text-[18px] font-bold text-[#F3F5F3]">
            {activity ? 'تفاصيل وتعديل النشاط' : 'جدولة نشاط جديد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-2 rounded-full text-[#8E968E] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="act-title" className="block text-[13px] text-[#A6AEA6]">
              اسم النشاط
            </label>
            <input
              id="act-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: اجتماع تنسيق الأعضاء الشهري"
              required
              autoFocus
              className="w-full px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14.5px] text-[#F1F4F1] placeholder:text-[#737B73] focus:border-[#558A5C] outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-[13px] text-[#A6AEA6]">نوع النشاط</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(ACTIVITY_CATEGORIES) as ActivityCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#223624] border-[#355538] text-[#84E394] font-medium'
                      : 'bg-[#121412] border-[#2A302A] text-[#A0A8A0]'
                  }`}
                >
                  {ACTIVITY_CATEGORIES[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="act-date" className="block text-[13px] text-[#A6AEA6]">
                التاريخ
              </label>
              <input
                id="act-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none focus:border-[#558A5C]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="act-time" className="block text-[13px] text-[#A6AEA6]">
                الوقت
              </label>
              <input
                id="act-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none focus:border-[#558A5C]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="act-location" className="block text-[13px] text-[#A6AEA6]">
              المكان
            </label>
            <input
              id="act-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="مثال: مقر الجمعية أو عبر الإنترنت"
              className="w-full px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] placeholder:text-[#737B73] focus:border-[#558A5C] outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="act-desc" className="block text-[13px] text-[#A6AEA6]">
              تفاصيل إضافية (اختياري)
            </label>
            <textarea
              id="act-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="أهداف اللقاء أو ما يحتاج الأعضاء معرفته..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] placeholder:text-[#737B73] focus:border-[#558A5C] outline-none resize-none"
            />
          </div>

          {members.length > 0 && isManager && (
            <div className="space-y-2 pt-1">
              <span className="block text-[13px] text-[#A6AEA6]">
                الأعضاء المكلّفون بهذا العمل ({assignedMemberIds.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {members.map((m) => {
                  const selected = assignedMemberIds.includes(m.id);
                  const done = completedByIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleAssigned(m.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#223624] border-[#365739] text-[#84E394]'
                          : 'bg-[#121412] border-[#282D28] text-[#9EA59E]'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" strokeWidth={2.5} />}
                      <span>{m.name}{done ? ' · أنجز' : ''}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {members.length > 0 && isManager && (
            <div className="space-y-2 pt-1">
              <span className="block text-[13px] text-[#A6AEA6]">
                الأعضاء المشاركون / الحضور ({attendeeIds.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {members.map((m) => {
                  const selected = attendeeIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleAttendee(m.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1F2C2B] border-[#35524F] text-[#9CE3DA]'
                          : 'bg-[#121412] border-[#282D28] text-[#9EA59E]'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" strokeWidth={2.5} />}
                      <span>{m.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-[#252A25]">
          {activity && onDelete && isManager ? (
            <button
              type="button"
              onClick={() => {
                onDelete(activity.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-[13px] text-[#E57C73] hover:text-[#F29F97] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>حذف</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-[13.5px] text-[#A6AEA6] hover:text-white cursor-pointer"
            >
              {isManager ? 'إلغاء' : 'إغلاق'}
            </button>
            {isManager && (
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-white text-[#121412] text-[13.5px] font-semibold hover:bg-[#E7F4E9] transition-colors cursor-pointer min-h-[40px]"
              >
                {activity ? 'حفظ التعديلات' : 'إضافة العمل / النشاط'}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
