import { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'panel') {
      return (
        <div className="rounded-xl bg-[#223624]/60 border border-[#325135] px-4 py-3 text-[13px] text-[#8CE09B]">
          التطبيق مثبّت بالفعل ويعمل بوضع مستقل على جهازك.
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="تثبيت التطبيق على الهاتف"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#2E352E] bg-[#1C201C] hover:bg-[#223624] text-[#DCE2DC] hover:text-[#84E394] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={2} />
          <span>تثبيت</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#223624] hover:bg-[#2B462E] border border-[#345537] text-[#8CE09B] text-[13.5px] font-semibold transition-colors cursor-pointer min-h-[44px]"
        >
          <Smartphone className="w-4 h-4" strokeWidth={2} />
          <span>تثبيت التطبيق على الهاتف</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-[#181B18] border border-[#2D342D] p-6 space-y-5 shadow-2xl animate-gentle-up">
            <div className="flex items-center justify-between gap-3">
              <h3 id="pwa-guide-title" className="text-[18px] font-bold text-[#F3F5F3]">
                تثبيت «مساحة» على هاتفك
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="p-1.5 rounded-full text-[#8E968E] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-[14px] leading-[1.7] text-[#DCE2DC] list-decimal list-inside">
                <li>افتح الرابط في متصفح <strong>Safari</strong>.</li>
                <li>
                  اضغط على زر <strong>المشاركة</strong>{' '}
                  <Share className="inline w-4 h-4 text-[#84E394] mx-0.5" /> أسفل الشاشة.
                </li>
                <li>
                  اختر <strong>إضافة إلى الشاشة الرئيسية</strong> (Add to Home Screen).
                </li>
                <li>اضغط <strong>إضافة</strong> وسيظهر التطبيق بأيقونته الخاصة.</li>
              </ol>
            ) : (
              <div className="space-y-4 text-[14px] leading-[1.7] text-[#DCE2DC]">
                <div>
                  <div className="text-[13px] font-semibold text-[#84E394] mb-1">
                    على أندرويد (Chrome):
                  </div>
                  <ol className="space-y-1.5 list-decimal list-inside text-[#C9D0C9]">
                    <li>
                      اضغط قائمة النقاط الثلاث{' '}
                      <MoreVertical className="inline w-4 h-4 text-[#84E394]" /> أعلى المتصفح.
                    </li>
                    <li>اختر <strong>تثبيت التطبيق</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.</li>
                  </ol>
                </div>
                <div className="pt-3 border-t border-[#262C26]">
                  <div className="text-[13px] font-semibold text-[#84E394] mb-1">
                    على آيفون (Safari):
                  </div>
                  <ol className="space-y-1.5 list-decimal list-inside text-[#C9D0C9]">
                    <li>
                      اضغط زر <strong>المشاركة</strong>{' '}
                      <Share className="inline w-4 h-4 text-[#84E394]" /> أسفل Safari.
                    </li>
                    <li>اختر <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
                  </ol>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-full bg-white text-[#121412] text-[14px] font-semibold cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#3A2E14] border border-[#6E5621] text-[#F7D78C] text-[12.5px] font-medium shadow-lg whitespace-nowrap"
    >
      وضع بدون إنترنت — يتم عرض البيانات المحفوظة
    </div>
  );
}
