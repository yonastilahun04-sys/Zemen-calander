import { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../lib/i18n';

interface InstallAppButtonProps {
  lang: Language;
}

export function InstallAppButton({ lang }: InstallAppButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const isAm = lang === 'am';

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] sm:min-h-0 sm:py-1 rounded-md border border-[#14532D]/40 bg-white dark:bg-[#161B22] text-[#14532D] dark:text-emerald-400 hover:bg-[#14532D] hover:text-white dark:hover:bg-emerald-700 dark:hover:text-white text-xs font-medium transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        {isInstallable ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
        <span className={isAm ? 'font-ethiopic' : ''}>
          {isAm ? 'አንድሮይድ ላይ ጫን' : 'Install App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 shadow-xl">
            {/* Android bottom-sheet drag handle */}
            <div className="sm:hidden w-10 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mb-4" aria-hidden="true" />

            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <img
                  src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
                  alt="Zemen app icon"
                  className="w-10 h-10 rounded-xl border border-neutral-200 dark:border-neutral-700"
                />
                <div>
                  <h2
                    id="install-guide-title"
                    className={`font-display text-base font-semibold text-neutral-900 dark:text-neutral-50 ${isAm ? 'font-ethiopic' : ''}`}
                  >
                    {isAm ? 'ዘመንን በስልክዎ ላይ ይጫኑ' : 'Install Zemen on Your Phone'}
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {isAm ? 'ከመስመር ውጭ (Offline) ይሰራል' : 'Works offline as a standalone app'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={isAm ? 'ዝጋ' : 'Close'}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`mt-4 space-y-4 text-sm text-neutral-700 dark:text-neutral-300 ${isAm ? 'font-ethiopic' : ''}`}>
              <div>
                <h3 className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 mb-1.5">
                  {isIOS
                    ? isAm
                      ? 'በ iPhone / iPad (Safari)'
                      : 'On iPhone / iPad (Safari)'
                    : isAm
                    ? 'በ Android (Chrome ወይም Edge)'
                    : 'On Android (Chrome or Edge)'}
                </h3>
                {isIOS ? (
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>{isAm ? 'ከታች ያለውን Share ቁልፍ ይንኩ።' : 'Tap the Share button in Safari.'}</li>
                    <li>{isAm ? '«Add to Home Screen» የሚለውን ይምረጡ።' : 'Scroll down and tap Add to Home Screen.'}</li>
                    <li>{isAm ? '«Add» ብለው ያረጋግጡ።' : 'Tap Add to finish installing.'}</li>
                  </ol>
                ) : (
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>
                      {isAm
                        ? 'ይህን ገጽ በስልክዎ Chrome አሳሽ ይክፈቱ።'
                        : 'Open this app URL in Chrome on your Android phone.'}
                    </li>
                    <li>
                      {isAm
                        ? 'ከላይ በቀኝ በኩል ያለውን ⋮ ምናሌ (Menu) ይንኩ።'
                        : 'Tap the three-dot menu (⋮) in the top-right corner.'}
                    </li>
                    <li>
                      {isAm
                        ? '«Install app» ወይም «Add to Home screen» የሚለውን ይምረጡ።'
                        : 'Tap Install app (or Add to Home screen) and confirm.'}
                    </li>
                  </ol>
                )}
              </div>

              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
                  {isAm ? 'APK ፋይል ያስፈልግዎታል?' : 'Need a standalone Android APK file?'}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {isAm
                    ? 'ይህ መተግበሪያ ለአንድሮይድ ሙሉ PWA ማኒፌስት፣ አይከን እና ከመስመር ውጭ ድጋፍ አለው። የተጋራውን ሊንክ በ PWABuilder.com ላይ በማስገባት ቀጥታ የ .apk ወይም .aab ፋይል ማመንጨት ይችላሉ።'
                    : 'This app ships with a complete Android Web App Manifest, adaptive icons, and offline service worker. You can paste its published URL into PWABuilder.com or Bubblewrap to generate a signed .apk or Play Store .aab package.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] py-2.5 text-sm font-medium rounded-xl bg-[#14532D] hover:bg-[#166534] text-white transition-colors active:scale-[0.98] cursor-pointer"
            >
              {isAm ? 'ተረድቻለሁ' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
