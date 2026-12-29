import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { POST_CATEGORIES, PostCategory } from '../types';

interface QuickPostModalProps {
  isOpen: boolean;
  authorName: string;
  onClose: () => void;
  onPublish: (category: PostCategory, content: string) => void;
}

export function QuickPostModal({
  isOpen,
  authorName,
  onClose,
  onPublish,
}: QuickPostModalProps) {
  const [category, setCategory] = useState<PostCategory>('announcement');
  const [content, setContent] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onPublish(category, content.trim());
    setContent('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-post-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#181B18] border border-[#2C322C] shadow-2xl animate-gentle-up"
      >
        <div className="w-10 h-1 rounded-full bg-[#363D36] mx-auto mt-3 sm:hidden" />

        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#252A25]">
          <h2 id="quick-post-title" className="text-[17px] font-bold text-[#F3F5F3]">
            رسالة سريعة للمجتمع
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
          <div className="flex items-center justify-between gap-2 text-[13px] text-[#9FA69F]">
            <span>النشر باسم: {authorName}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['announcement', 'discussion', 'suggestion', 'reminder'] as PostCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#223624] border-[#355538] text-[#84E394] font-medium'
                      : 'bg-[#121412] border-[#2A302A] text-[#9EA59E]'
                  }`}
                >
                  {POST_CATEGORIES[cat]}
                </button>
              )
            )}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="اكتب رسالتك أو إعلانك السريع للأعضاء..."
            rows={4}
            autoFocus
            className="w-full px-4 py-3 rounded-xl bg-[#121412] border border-[#2A302A] text-[14.5px] leading-[1.65] text-[#F1F4F1] placeholder:text-[#737B73] focus:border-[#558A5C] outline-none resize-none"
          />
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-[#252A25]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-[13.5px] text-[#A6AEA6] cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={!content.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#121412] text-[13.5px] font-semibold hover:bg-[#E7F4E9] disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>إرسال للمجتمع</span>
          </button>
        </div>
      </form>
    </div>
  );
}
