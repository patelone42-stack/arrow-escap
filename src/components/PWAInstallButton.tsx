import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install Arrow Escape app on your phone"
        className="h-10 px-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0E8A54] bg-gradient-to-b from-[#34DE8F] to-[#16A765] text-white text-xs font-bold shadow-[0_3px_0_#0D7A4A] hover:from-[#42E699] hover:to-[#1BB670] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Install</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2822]/45 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-app-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md bg-[#FFF9ED] border-[3px] border-[#DFB984] rounded-3xl shadow-[0_8px_0_#C59B62,0_20px_40px_rgba(61,40,34,0.22)] p-6 text-left animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EAD6B8]">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#0E8A54]" aria-hidden="true" />
                <h2 id="install-app-title" className="font-display text-xl font-bold text-[#3D2822]">
                  Install on Phone / APK
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="w-9 h-9 flex items-center justify-center rounded-xl border-2 border-[#DFB984] bg-white text-[#7A5948] hover:text-[#3D2822] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#5B4236] leading-relaxed">
                <li>
                  <span className="font-bold text-[#3D2822]">1.</span> Tap the{' '}
                  <span className="font-bold text-[#3D2822]">Share</span> icon in Safari&apos;s toolbar.
                </li>
                <li>
                  <span className="font-bold text-[#3D2822]">2.</span> Scroll down and choose{' '}
                  <span className="font-bold text-[#3D2822]">Add to Home Screen</span>.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-[#5B4236] leading-relaxed">
                <li>
                  <span className="font-display font-bold text-[#3D2822]">Direct Android Install:</span>{' '}
                  Open the published game link directly in Chrome on Android, then tap the{' '}
                  <span className="font-semibold text-[#3D2822]">Install app</span> option in Chrome&apos;s menu to install it with its icon and play offline.
                </li>
                <li>
                  <span className="font-display font-bold text-[#3D2822]">Downloadable APK:</span>{' '}
                  Paste the published game URL into <span className="font-semibold text-[#3D2822]">pwabuilder.com</span> and choose Android to package a signed <span className="font-mono text-xs font-bold">.apk</span> file.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#1DB976] text-white text-sm font-bold shadow-[0_3px_0_#0E8A54] hover:bg-[#17A766] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-3 z-50 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D69819] bg-[#FFF4D6] px-3 py-1.5 text-xs font-bold text-[#5B2C24] shadow-[0_3px_0_#C2850F]"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
      <span>Offline Mode</span>
    </div>
  );
};
