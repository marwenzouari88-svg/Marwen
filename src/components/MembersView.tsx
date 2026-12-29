import { useMemo, useState } from 'react';
import { Check, Copy, Phone, Plus, Search, Share2, Trash2, UserPlus, X } from 'lucide-react';
import { MEMBER_ROLES, Member, MemberRole } from '../types';
import { formatArabicFullDate, getInitials } from '../lib/storage';

interface MembersViewProps {
  associationName: string;
  members: Member[];
  onAddMember: (payload: Omit<Member, 'id' | 'joinedAt'>) => void;
  onDeleteMember: (id: string) => void;
  onCopyInvite: () => void;
}

export function MembersView({
  associationName,
  members,
  onAddMember,
  onDeleteMember,
  onCopyInvite,
}: MembersViewProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | MemberRole>('all');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState<MemberRole>('member');
  const [committee, setCommittee] = useState('');
  const [phone, setPhone] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.committee.toLowerCase().includes(q) ||
        MEMBER_ROLES[m.role].toLowerCase().includes(q)
      );
    });
  }, [members, roleFilter, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember({
      name: name.trim(),
      role,
      committee: committee.trim() || 'عضوية عامة',
      phone: phone.trim(),
    });
    setName('');
    setRole('member');
    setCommittee('');
    setPhone('');
    setShowAdd(false);
  };

  const handleCopyPhone = async (member: Member) => {
    if (!member.phone) return;
    try {
      await navigator.clipboard.writeText(member.phone);
      setCopiedPhoneId(member.id);
      setTimeout(() => setCopiedPhoneId((prev) => (prev === member.id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6 animate-gentle-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-bold text-[#F3F5F3]">
            الأعضاء
          </h1>
          <p className="text-[14px] text-[#8E968E] mt-1 tabular-nums">
            {members.length} أعضاء في {associationName}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCopyInvite}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#2E342E] bg-[#181B18] hover:bg-[#202520] text-[#E0E5E0] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Share2 className="w-4 h-4" />
            <span>دعوة عضو</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#223624] hover:bg-[#2A442C] border border-[#325135] text-[#84E394] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            {showAdd ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{showAdd ? 'إغلاق' : 'إضافة عضو'}</span>
          </button>
        </div>
      </div>

      {/* Add Member Form */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#2C332C] bg-[#171B17] p-5 space-y-4 animate-gentle-up"
        >
          <h2 className="text-[16px] font-semibold text-[#F1F4F1]">
            تسجيل عضو جديد
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="الاسم الكامل"
              required
              className="px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] placeholder:text-[#7D857D] focus:border-[#4C7A52] outline-none"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as MemberRole)}
              className="px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none cursor-pointer"
            >
              {Object.entries(MEMBER_ROLES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={committee}
              onChange={(e) => setCommittee(e.target.value)}
              placeholder="اللجنة أو المجال (مثال: الإعلام، التطوع)"
              className="px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] placeholder:text-[#7D857D] focus:border-[#4C7A52] outline-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="رقم التواصل (اختياري)"
              dir="ltr"
              className="px-4 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] placeholder:text-[#7D857D] focus:border-[#4C7A52] outline-none text-right"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-full text-[13.5px] text-[#9EA59E] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#223624] border border-[#325135] text-[#84E394] text-[13.5px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>حفظ العضو</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-full bg-[#181B18] border border-[#262B26] overflow-x-auto max-w-full">
          {[
            { key: 'all' as const, label: 'الكل' },
            { key: 'admin' as const, label: 'الإدارة' },
            { key: 'coordinator' as const, label: 'المنسّقون' },
            { key: 'member' as const, label: 'الأعضاء' },
            { key: 'volunteer' as const, label: 'المتطوعون' },
          ].map((tab) => {
            const active = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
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
            placeholder="ابحث بالاسم أو اللجنة..."
            className="w-full pr-10 pl-4 py-2.5 rounded-full bg-[#181B18] border border-[#282D28] text-[14px] text-[#F1F4F1] placeholder:text-[#7D857D] focus:border-[#4C7A52] outline-none"
          />
        </div>
      </div>

      {/* Members Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#272B27] bg-[#151815] px-6 py-16 text-center space-y-2">
          <p className="text-[16px] font-semibold text-[#F1F4F1]">لا يوجد أعضاء مطابقون</p>
          <p className="text-[14px] text-[#8E968E]">أضف عضواً جديداً أو عدّل خيارات البحث.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member) => (
            <article
              key={member.id}
              className="rounded-2xl border border-[#272C27] bg-[#171A17] p-5 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#223624] border border-[#2E4930] text-[#84E394] flex items-center justify-center font-semibold text-[14px] shrink-0">
                  {getInitials(member.name)}
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-[15.5px] font-semibold text-[#F1F4F1] truncate">
                    {member.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#8E968E]">
                    <span className="text-[#7BD98B]">{MEMBER_ROLES[member.role]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{member.committee}</span>
                  </div>
                  <div className="text-[11.5px] text-[#737B73]">
                    انضم في {formatArabicFullDate(member.joinedAt)}
                  </div>
                  {member.phone && (
                    <button
                      type="button"
                      onClick={() => handleCopyPhone(member)}
                      className="inline-flex items-center gap-1.5 pt-1 text-[12px] text-[#B8C0B8] hover:text-[#84E394] font-mono-num cursor-pointer"
                      dir="ltr"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{member.phone}</span>
                      {copiedPhoneId === member.id ? (
                        <Check className="w-3 h-3 text-[#84E394]" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-60" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onDeleteMember(member.id)}
                aria-label={`حذف ${member.name}`}
                className="p-2 rounded-full text-[#6E766E] hover:text-[#EA7E75] transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
