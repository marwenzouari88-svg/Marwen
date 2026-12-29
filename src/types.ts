export type NavTab = 'home' | 'activities' | 'members' | 'community';

export type ActivityCategory = 'meeting' | 'workshop' | 'volunteer' | 'trip' | 'event';

export const ACTIVITY_CATEGORIES: Record<ActivityCategory, string> = {
  meeting: 'اجتماع',
  workshop: 'ورشة عمل',
  volunteer: 'تطوع',
  trip: 'رحلة',
  event: 'فعالية',
};

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: string; // 'YYYY-MM-DD'
  time: string; // 'HH:mm'
  location: string;
  category: ActivityCategory;
  attendeeIds: string[];
  assignedMemberIds?: string[];
  completedByIds?: string[];
  createdAt: string;
}

export type MemberRole = 'admin' | 'coordinator' | 'member' | 'volunteer';

export const MEMBER_ROLES: Record<MemberRole, string> = {
  admin: 'الإدارة',
  coordinator: 'منسّق لجنة',
  member: 'عضو',
  volunteer: 'متطوع',
};

export interface Member {
  id: string;
  name: string;
  role: MemberRole;
  committee: string;
  phone: string;
  joinedAt: string; // 'YYYY-MM-DD'
}

export type PostCategory = 'announcement' | 'discussion' | 'suggestion' | 'reminder';

export const POST_CATEGORIES: Record<PostCategory, string> = {
  announcement: 'إعلان',
  discussion: 'نقاش',
  suggestion: 'اقتراح',
  reminder: 'تذكير',
};

export interface PostComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  category: PostCategory;
  content: string;
  pinned: boolean;
  likes: number;
  likedByMe: boolean;
  comments: PostComment[];
  createdAt: string;
}

export interface AssociationInfo {
  name: string;
  description: string;
  city: string;
  currentMemberName: string;
  viewMode: 'manager' | 'member';
}

export interface AssociationData {
  info: AssociationInfo;
  activities: Activity[];
  members: Member[];
  posts: CommunityPost[];
}
