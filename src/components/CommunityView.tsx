import { useMemo, useState } from 'react';
import { Heart, MessageSquare, Pin, Send, Trash2 } from 'lucide-react';
import { CommunityPost, POST_CATEGORIES, PostCategory } from '../types';
import { formatRelativeTime, getInitials } from '../lib/storage';

interface CommunityViewProps {
  posts: CommunityPost[];
  currentAuthorName: string;
  onAddPost: (category: PostCategory, content: string) => void;
  onToggleLike: (postId: string) => void;
  onTogglePin: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onDeletePost: (postId: string) => void;
}

export function CommunityView({
  posts,
  currentAuthorName,
  onAddPost,
  onToggleLike,
  onTogglePin,
  onAddComment,
  onDeletePost,
}: CommunityViewProps) {
  const [filter, setFilter] = useState<'all' | PostCategory>('all');
  const [category, setCategory] = useState<PostCategory>('discussion');
  const [content, setContent] = useState('');
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');

  const filtered = useMemo(() => {
    return [...posts]
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
      .filter((p) => (filter === 'all' ? true : p.category === filter));
  }, [posts, filter]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddPost(category, content.trim());
    setContent('');
  };

  const handleCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    onAddComment(postId, commentDraft.trim());
    setCommentDraft('');
  };

  return (
    <div className="space-y-6 animate-gentle-up max-w-3xl">
      <div>
        <h1 className="text-[30px] sm:text-[34px] font-bold text-[#F3F5F3]">
          المجتمع
        </h1>
        <p className="text-[14px] text-[#8E968E] mt-1">
          إعلانات الجمعية، النقاشات، ومقترحات الأعضاء في مكان واحد.
        </p>
      </div>

      {/* Composer */}
      <form
        onSubmit={handlePublish}
        className="rounded-2xl border border-[#282D28] bg-[#171A17] p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#223624] text-[#84E394] flex items-center justify-center text-[12px] font-semibold">
              {getInitials(currentAuthorName)}
            </div>
            <span className="text-[13.5px] font-medium text-[#E4EAE4]">
              {currentAuthorName}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {(['announcement', 'discussion', 'suggestion', 'reminder'] as PostCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[12px] transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#223624] text-[#84E394] font-semibold'
                      : 'text-[#8E968E] hover:text-[#F1F4F1]'
                  }`}
                >
                  {POST_CATEGORIES[cat]}
                </button>
              )
            )}
          </div>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="شارك إعلاناً أو فكرة أو نقاشاً مع أعضاء الجمعية..."
          rows={3}
          className="w-full rounded-xl bg-[#121412] border border-[#262B26] px-4 py-3 text-[14.5px] leading-[1.65] text-[#F1F4F1] placeholder:text-[#7A827A] focus:border-[#4C7A52] outline-none resize-none"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!content.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white text-[#121412] text-[13.5px] font-semibold hover:bg-[#E7F4E9] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[40px]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>نشر</span>
          </button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 p-1 rounded-full bg-[#181B18] border border-[#262B26] overflow-x-auto w-fit max-w-full">
        {[
          { key: 'all' as const, label: 'الكل' },
          { key: 'announcement' as const, label: 'إعلانات' },
          { key: 'discussion' as const, label: 'نقاشات' },
          { key: 'suggestion' as const, label: 'اقتراحات' },
          { key: 'reminder' as const, label: 'تذكيرات' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
              filter === tab.key
                ? 'bg-[#223624] text-[#84E394] font-semibold'
                : 'text-[#9BA29B] hover:text-[#F1F4F1]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#272B27] bg-[#151815] px-6 py-14 text-center space-y-2">
          <MessageSquare className="w-9 h-9 text-[#8E968E] mx-auto" strokeWidth={1.6} />
          <p className="text-[15.5px] font-semibold text-[#F1F4F1]">لا منشورات هنا بعد</p>
          <p className="text-[13.5px] text-[#8E968E]">ابدأ أول نقاش مع أعضاء الجمعية.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((post) => {
            const commentsOpen = openCommentsId === post.id;
            return (
              <article
                key={post.id}
                className="rounded-2xl border border-[#272C27] bg-[#171A17] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#223624] text-[#84E394] flex items-center justify-center text-[13px] font-semibold shrink-0">
                      {getInitials(post.authorName)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold text-[#F1F4F1] truncate">
                        {post.authorName}
                      </div>
                      <div className="flex items-center gap-2 text-[12px] text-[#8E968E]">
                        <span className="text-[#7BD98B]">{POST_CATEGORIES[post.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTime(post.createdAt)}</span>
                        {post.pinned && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#D4DFD5]">مثبّت</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePin(post.id)}
                      aria-label={post.pinned ? 'إلغاء التثبيت' : 'تثبيت المنشور'}
                      className={`p-2 rounded-full transition-colors cursor-pointer ${
                        post.pinned ? 'text-[#84E394]' : 'text-[#737B73] hover:text-[#F1F4F1]'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      aria-label="حذف المنشور"
                      className="p-2 rounded-full text-[#737B73] hover:text-[#EA7E75] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-[15px] leading-[1.75] text-[#E6EBE6] whitespace-pre-line">
                  {post.content}
                </p>

                <div className="flex items-center gap-4 pt-3 border-t border-[#232823]">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 text-[13px] transition-colors cursor-pointer min-h-[34px] ${
                      post.likedByMe
                        ? 'text-[#84E394] font-medium'
                        : 'text-[#8E968E] hover:text-[#F1F4F1]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">{post.likes}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenCommentsId(commentsOpen ? null : post.id)}
                    className="inline-flex items-center gap-1.5 text-[13px] text-[#8E968E] hover:text-[#F1F4F1] transition-colors cursor-pointer min-h-[34px]"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="tabular-nums">
                      {post.comments.length} {post.comments.length === 1 ? 'تعليق' : 'تعليقات'}
                    </span>
                  </button>
                </div>

                {commentsOpen && (
                  <div className="space-y-3 pt-2 border-t border-[#232823]">
                    {post.comments.map((c) => (
                      <div key={c.id} className="flex items-start gap-2.5 text-[13.5px]">
                        <div className="w-7 h-7 rounded-full bg-[#242A24] text-[#C8D1C8] flex items-center justify-center text-[11px] font-semibold shrink-0 mt-0.5">
                          {getInitials(c.authorName)}
                        </div>
                        <div className="flex-1 rounded-xl bg-[#121412] border border-[#232823] px-3.5 py-2.5 space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[12px]">
                            <span className="font-semibold text-[#E6EBE6]">{c.authorName}</span>
                            <span className="text-[#788078]">{formatRelativeTime(c.createdAt)}</span>
                          </div>
                          <p className="text-[#C8D0C8] leading-[1.6]">{c.content}</p>
                        </div>
                      </div>
                    ))}
                    <form
                      onSubmit={(e) => handleCommentSubmit(e, post.id)}
                      className="flex items-center gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                        placeholder="أضف تعليقاً..."
                        className="flex-1 px-4 py-2 rounded-full bg-[#121412] border border-[#2A302A] text-[13.5px] text-[#F1F4F1] placeholder:text-[#788078] focus:border-[#4C7A52] outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!commentDraft.trim()}
                        className="px-4 py-2 rounded-full bg-[#223624] text-[#84E394] text-[13px] font-medium disabled:opacity-40 cursor-pointer"
                      >
                        رد
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
