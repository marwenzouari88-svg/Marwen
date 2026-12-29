import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2, Upload, X } from 'lucide-react';
import { AssociationData, AssociationInfo } from '../types';
import { exportAssociationJson, parseImportedAssociation } from '../lib/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface AssociationModalProps {
  isOpen: boolean;
  data: AssociationData;
  onClose: () => void;
  onSaveInfo: (info: AssociationInfo) => void;
  onImportData: (data: AssociationData) => void;
}

export function AssociationModal({
  isOpen,
  data,
  onClose,
  onSaveInfo,
  onImportData,
}: AssociationModalProps) {
  const [name, setName] = useState(data.info.name);
  const [description, setDescription] = useState(data.info.description);
  const [city, setCity] = useState(data.info.city);
  const [memberName, setMemberName] = useState(data.info.currentMemberName);
  const [viewMode, setViewMode] = useState<'manager' | 'member'>(data.info.viewMode);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(data.info.name);
    setDescription(data.info.description);
    setCity(data.info.city);
    setMemberName(data.info.currentMemberName);
    setViewMode(data.info.viewMode);
    setFeedback(null);
  }, [isOpen, data.info]);

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const inviteText = `أنت مدعو للانضمام إلى جمعية «${data.info.name}»${
    data.info.description ? `\n${data.info.description}` : ''
  }\n${shareUrl}`;

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2800);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveInfo({
      name: name.trim() || 'مساحة',
      description: description.trim(),
      city: city.trim(),
      currentMemberName: memberName.trim() || 'عضو',
      viewMode,
    });
    flash('تم حفظ بيانات الجمعية بنجاح.');
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopiedLink(true);
      flash('تم نسخ رابط ودعوة الجمعية.');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      flash('تعذّر النسخ التلقائي.');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `جمعية ${data.info.name}`,
          text: inviteText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyInvite();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedAssociation(String(reader.result ?? ''));
      if (!parsed) {
        flash('ملف النسخة الاحتياطية غير صالح.');
        return;
      }
      onImportData(parsed);
      flash('تم استعادة بيانات الجمعية بنجاح.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assoc-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#181B18] border border-[#2C322C] shadow-2xl animate-gentle-up">
        <div className="w-10 h-1 rounded-full bg-[#363D36] mx-auto mt-3 sm:hidden" />

        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#252A25]">
          <h2 id="assoc-modal-title" className="text-[18px] font-bold text-[#F3F5F3]">
            إعدادات الجمعية والمشاركة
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

        <div className="p-5 space-y-6">
          {feedback && (
            <div className="px-4 py-2.5 rounded-xl bg-[#223624] border border-[#325135] text-[#8CE09B] text-[13.5px]">
              {feedback}
            </div>
          )}

          {/* Share Section */}
          <section className="space-y-3 rounded-2xl bg-[#131613] border border-[#252A25] p-4">
            <h3 className="text-[14.5px] font-semibold text-[#F1F4F1]">
              مشاركة الجمعية مع الأعضاء
            </h3>
            <p className="text-[13px] text-[#8E968E] leading-[1.6]">
              انسخ رسالة الدعوة لإرسالها عبر واتساب أو أي تطبيق تواصل، أو صدّر ملف البيانات لمشاركته مع المشرفين.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#121412] text-[13px] font-semibold cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة الدعوة</span>
              </button>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#303730] bg-[#1A1E1A] text-[#E4EAE4] text-[13px] cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-[#84E394]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'تم النسخ' : 'نسخ الرابط'}</span>
              </button>
            </div>
            <div className="pt-2">
              <PWAInstallButton variant="panel" />
            </div>
          </section>

          {/* Association Info Form */}
          <form onSubmit={handleSave} className="space-y-3.5">
            <h3 className="text-[14.5px] font-semibold text-[#F1F4F1]">هوية الجمعية</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="assoc-name" className="text-[12.5px] text-[#9EA59E]">
                  اسم الجمعية
                </label>
                <input
                  id="assoc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none focus:border-[#558A5C]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="assoc-city" className="text-[12.5px] text-[#9EA59E]">
                  المدينة (اختياري)
                </label>
                <input
                  id="assoc-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="مثال: تونس، الرياض..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none focus:border-[#558A5C]"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="assoc-member" className="text-[12.5px] text-[#9EA59E]">
                اسمك كعضو حالي
              </label>
              <input
                id="assoc-member"
                type="text"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none focus:border-[#558A5C]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-[12.5px] text-[#9EA59E]">دورك الحالي في التطبيق</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('manager')}
                  className={`py-2.5 px-3 rounded-xl border text-[13px] transition-colors cursor-pointer ${
                    viewMode === 'manager'
                      ? 'bg-[#223624] border-[#355538] text-[#84E394] font-semibold'
                      : 'bg-[#121412] border-[#2A302A] text-[#9EA59E]'
                  }`}
                >
                  المدير (توزيع الأعمال)
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('member')}
                  className={`py-2.5 px-3 rounded-xl border text-[13px] transition-colors cursor-pointer ${
                    viewMode === 'member'
                      ? 'bg-[#223624] border-[#355538] text-[#84E394] font-semibold'
                      : 'bg-[#121412] border-[#2A302A] text-[#9EA59E]'
                  }`}
                >
                  عضو (تنفيذ وتواصل)
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="assoc-desc" className="text-[12.5px] text-[#9EA59E]">
                وصف مختصر
              </label>
              <textarea
                id="assoc-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#121412] border border-[#2A302A] text-[14px] text-[#F1F4F1] outline-none focus:border-[#558A5C] resize-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#223624] border border-[#325135] text-[#84E394] text-[13.5px] font-semibold cursor-pointer"
              >
                حفظ التغييرات
              </button>
            </div>
          </form>

          {/* Local Backup */}
          <section className="space-y-3 pt-4 border-t border-[#252A25]">
            <h3 className="text-[14px] font-semibold text-[#F1F4F1]">
              نسخ بيانات الجمعية واستعادتها
            </h3>
            <p className="text-[12.5px] text-[#8E968E] leading-[1.6]">
              البيانات محفوظة حالياً محلياً على هذا الجهاز. يمكنك تصدير نسخة لمشاركتها أو استعادتها على جهاز آخر.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  exportAssociationJson(data);
                  flash('تم تنزيل ملف البيانات.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#303730] bg-[#1A1E1A] text-[#E4EAE4] text-[13px] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تصدير البيانات</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#303730] bg-[#1A1E1A] text-[#E4EAE4] text-[13px] cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>استيراد ملف</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
