import { useEffect, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ListChecks,
  MessageCircle,
  MessagesSquare,
  Share2,
  Users,
} from 'lucide-react';
import {
  Activity,
  ActivityCategory,
  AssociationData,
  AssociationInfo,
  Member,
  NavTab,
  PostCategory,
} from './types';
import {
  createSampleActivities,
  generateId,
  getTodayKey,
  loadAssociationData,
  saveAssociationData,
} from './lib/storage';
import { HomeView } from './components/HomeView';
import { ActivitiesView } from './components/ActivitiesView';
import { MembersView } from './components/MembersView';
import { CommunityView } from './components/CommunityView';
import { ActivityModal } from './components/ActivityModal';
import { QuickPostModal } from './components/QuickPostModal';
import { AssociationModal } from './components/AssociationModal';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';

const NAV_TABS: { key: NavTab; label: string; icon: typeof CalendarDays }[] = [
  { key: 'home', label: 'الرئيسية', icon: CalendarDays },
  { key: 'activities', label: 'الأنشطة', icon: ListChecks },
  { key: 'members', label: 'الأعضاء', icon: Users },
  { key: 'community', label: 'المجتمع', icon: MessagesSquare },
];

export default function App() {
  const [data, setData] = useState<AssociationData>(() => loadAssociationData());
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [defaultActivityDate, setDefaultActivityDate] = useState<string | undefined>(undefined);
  const [quickPostOpen, setQuickPostOpen] = useState(false);
  const [assocModalOpen, setAssocModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveAssociationData(data);
  }, [data]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  const currentMember =
    data.members.find((m) => m.name === data.info.currentMemberName) ?? data.members[0];
  const currentMemberId = currentMember?.id ?? 'me';
  const isManager = data.info.viewMode !== 'member';

  const openNewActivity = (dateKey?: string) => {
    if (!isManager) return;
    setEditingActivity(null);
    setDefaultActivityDate(dateKey);
    setActivityModalOpen(true);
  };

  const openEditActivity = (act: Activity) => {
    setEditingActivity(act);
    setDefaultActivityDate(undefined);
    setActivityModalOpen(true);
  };

  const handleSaveActivity = (payload: {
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
  }) => {
    setData((prev) => {
      if (payload.id) {
        return {
          ...prev,
          activities: prev.activities.map((a) =>
            a.id === payload.id ? { ...a, ...payload } : a
          ),
        };
      }
      return {
        ...prev,
        activities: [
          {
            ...payload,
            id: generateId(),
            createdAt: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      };
    });
    showToast(payload.id ? 'تم تحديث العمل' : 'تمت إضافة العمل وتوزيعه');
  };

  const handleDeleteActivity = (id: string) => {
    setData((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }));
    showToast('تم حذف النشاط');
  };

  const handleToggleAttendance = (activityId: string, memberId: string) => {
    setData((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => {
        if (a.id !== activityId) return a;
        const exists = a.attendeeIds.includes(memberId);
        return {
          ...a,
          attendeeIds: exists
            ? a.attendeeIds.filter((id) => id !== memberId)
            : [...a.attendeeIds, memberId],
        };
      }),
    }));
  };

  const handleToggleTaskComplete = (activityId: string, memberId: string) => {
    setData((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => {
        if (a.id !== activityId) return a;
        const list = a.completedByIds ?? [];
        const exists = list.includes(memberId);
        return {
          ...a,
          completedByIds: exists
            ? list.filter((id) => id !== memberId)
            : [...list, memberId],
        };
      }),
    }));
  };

  const handleLoadSampleActivities = () => {
    setData((prev) => ({
      ...prev,
      activities: createSampleActivities(prev.members.map((m) => m.id)),
    }));
    showToast('تمت إضافة أنشطة تجريبية');
  };

  const handleAddMember = (payload: Omit<Member, 'id' | 'joinedAt'>) => {
    setData((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        {
          id: generateId(),
          ...payload,
          joinedAt: getTodayKey(),
        },
      ],
    }));
    showToast('تم تسجيل العضو الجديد');
  };

  const handleDeleteMember = (id: string) => {
    setData((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
    showToast('تم حذف العضو');
  };

  const handleAddPost = (category: PostCategory, content: string) => {
    setData((prev) => ({
      ...prev,
      posts: [
        {
          id: generateId(),
          authorName: prev.info.currentMemberName || 'عضو',
          category,
          content,
          pinned: false,
          likes: 0,
          likedByMe: false,
          comments: [],
          createdAt: new Date().toISOString(),
        },
        ...prev.posts,
      ],
    }));
    setActiveTab('community');
    showToast('تم النشر في المجتمع');
  };

  const handleToggleLike = (postId: string) => {
    setData((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      ),
    }));
  };

  const handleTogglePin = (postId: string) => {
    setData((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => (p.id === postId ? { ...p, pinned: !p.pinned } : p)),
    }));
  };

  const handleAddComment = (postId: string, content: string) => {
    setData((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: generateId(),
                  authorName: prev.info.currentMemberName || 'عضو',
                  content,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : p
      ),
    }));
  };

  const handleDeletePost = (postId: string) => {
    setData((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
  };

  const handleCopyInvite = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const text = `انضم إلى جمعية «${data.info.name}»\n${shareUrl}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: `جمعية ${data.info.name}`, text, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ رابط الدعوة لمشاركته');
    } catch {
      setAssocModalOpen(true);
    }
  };

  const handleSaveInfo = (info: AssociationInfo) => {
    setData((prev) => ({ ...prev, info }));
  };

  return (
    <div className="min-h-screen bg-[#121412] text-[#F1F4F1] flex flex-col">
      {/* Compact Top Bar matching the screenshot's association switcher pill */}
      <header className="sticky top-0 z-30 bg-[#121412]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setAssocModalOpen(true)}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[#1C201C] hover:bg-[#232823] border border-[#2C312C] transition-colors cursor-pointer min-h-[38px]"
          >
            <span
              className="w-6 h-6 rounded-full bg-[#2B8A4E] text-white flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 10h14l-1.2 9H6.2L5 10Z" />
                <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
              </svg>
            </span>
            <span className="text-[14px] font-semibold text-[#F1F4F1] whitespace-nowrap">
              {data.info.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#9FA69F]" />
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={() => setAssocModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#8CEAD6] hover:bg-[#A1F0DF] text-[#0E1815] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
            >
              <Share2 className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span>مشاركة</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport (with bottom clearance for floating pill dock) */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-28">
        {activeTab === 'home' && (
          <HomeView
            activities={data.activities}
            members={data.members}
            isManager={isManager}
            onAddActivityOnDate={openNewActivity}
            onOpenActivity={openEditActivity}
          />
        )}

        {activeTab === 'activities' && (
          <ActivitiesView
            activities={data.activities}
            members={data.members}
            currentMemberId={currentMemberId}
            isManager={isManager}
            onAddActivity={() => openNewActivity()}
            onEditActivity={openEditActivity}
            onToggleAttendance={handleToggleAttendance}
            onToggleTaskComplete={handleToggleTaskComplete}
            onDeleteActivity={handleDeleteActivity}
            onLoadSampleActivities={handleLoadSampleActivities}
          />
        )}

        {activeTab === 'members' && (
          <MembersView
            associationName={data.info.name}
            members={data.members}
            onAddMember={handleAddMember}
            onDeleteMember={handleDeleteMember}
            onCopyInvite={handleCopyInvite}
          />
        )}

        {activeTab === 'community' && (
          <CommunityView
            posts={data.posts}
            currentAuthorName={data.info.currentMemberName || 'عضو'}
            onAddPost={handleAddPost}
            onToggleLike={handleToggleLike}
            onTogglePin={handleTogglePin}
            onAddComment={handleAddComment}
            onDeletePost={handleDeletePost}
          />
        )}
      </main>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#223624] border border-[#345437] text-[#8CE09B] text-[13px] font-medium shadow-lg whitespace-nowrap animate-gentle-up"
        >
          {toast}
        </div>
      )}

      {/* Floating Bottom Navigation Pill Dock + White Circular Chat FAB (exact screenshot silhouette) */}
      <div className="fixed bottom-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-lg mx-auto flex items-center gap-2.5 pointer-events-auto">
          <nav
            aria-label="التنقل الرئيسي"
            className="flex-1 grid grid-cols-4 items-center p-1.5 rounded-full bg-[#1B1E1B]/95 backdrop-blur-md border border-[#2C312C] shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-full transition-colors cursor-pointer min-h-[50px] ${
                    active
                      ? 'bg-[#223624] text-[#7FE090]'
                      : 'text-[#AEB5AE] hover:text-[#F1F4F1]'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.1 : 1.75} />
                  <span className="text-[11px] font-medium whitespace-nowrap leading-tight">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Crisp White Circular Chat FAB */}
          <button
            type="button"
            onClick={() => setQuickPostOpen(true)}
            aria-label="إرسال رسالة سريعة للمجتمع"
            className="w-[58px] h-[58px] rounded-full bg-white hover:bg-[#E9F5EB] text-[#121412] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-transform active:scale-95 cursor-pointer shrink-0"
          >
            <MessageCircle className="w-6 h-6" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Modals */}
      <ActivityModal
        isOpen={activityModalOpen}
        activity={editingActivity}
        defaultDate={defaultActivityDate}
        members={data.members}
        isManager={isManager}
        onClose={() => setActivityModalOpen(false)}
        onSave={handleSaveActivity}
        onDelete={handleDeleteActivity}
      />

      <QuickPostModal
        isOpen={quickPostOpen}
        authorName={data.info.currentMemberName || 'عضو'}
        onClose={() => setQuickPostOpen(false)}
        onPublish={handleAddPost}
      />

      <AssociationModal
        isOpen={assocModalOpen}
        data={data}
        onClose={() => setAssocModalOpen(false)}
        onSaveInfo={handleSaveInfo}
        onImportData={(imported) => setData(imported)}
      />

      <OfflineBanner />
    </div>
  );
}
