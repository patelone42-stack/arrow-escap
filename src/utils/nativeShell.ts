import { Capacitor } from '@capacitor/core';
import { SplashScreen as CapSplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export async function initNativeAndroidShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.hide();
  } catch {
    // Ignore on platforms where StatusBar API is unavailable
  }

  try {
    await CapSplashScreen.hide({ fadeOutDuration: 220 });
  } catch {
    // Ignore if splash is already hidden
  }
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

export function requestWebFullscreen(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  if (Capacitor.isNativePlatform()) {
    return;
  }

  const doc = document as FullscreenDocument;
  if (doc.fullscreenElement || doc.webkitFullscreenElement) {
    return;
  }

  const el = document.documentElement as FullscreenElement;

  try {
    if (typeof el.requestFullscreen === 'function') {
      try {
        const result = el.requestFullscreen({ navigationUI: 'hide' });
        if (result && typeof result.catch === 'function') {
          result.catch(() => {});
        }
      } catch {
        const fallback = el.requestFullscreen();
        if (fallback && typeof fallback.catch === 'function') {
          fallback.catch(() => {});
        }
      }
      return;
    }

    if (typeof el.webkitRequestFullscreen === 'function') {
      const result = el.webkitRequestFullscreen();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    }
  } catch {
    // Ignore browsers or iframes that block fullscreen requests
  }
}

