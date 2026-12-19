'use client';

import React from 'react';

interface Props {
  deepPath?: string;
  label?: string;
  compact?: boolean;
}

export function AppGateCta({
  deepPath = '',
  label = 'Open in Cotton Rooster App',
  compact = false
}: Props) {
  const iosUrl = process.env.NEXT_PUBLIC_IOS_STORE_URL || 'https://apps.apple.com/';
  const androidUrl =
    process.env.NEXT_PUBLIC_ANDROID_STORE_URL || 'https://play.google.com/store/apps';
  const scheme = process.env.NEXT_PUBLIC_DEEP_LINK_SCHEME || 'cottonrooster://';

  const handleOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const fallback = isAndroid ? androidUrl : isIOS ? iosUrl : iosUrl;

    const cleanPath = deepPath.replace(/^\//, '');
    const appUri = `${scheme}${cleanPath}`;
    const start = Date.now();
    window.location.href = appUri;

    setTimeout(() => {
      if (Date.now() - start < 1800) {
        window.location.href = fallback;
      }
    }, 1200);
  };

  if (compact) {
    return (
      <button onClick={handleOpen} className="btn-accent">
        {label}
      </button>
    );
  }

  return (
    <div className="sticky-bar">
      <div className="sticky-inner">
        <div>
          <strong style={{ color: '#fff', fontSize: 15 }}>Cotton Rooster</strong>
          <div style={{ color: '#94a3b8', fontSize: 12 }}>
            Track schedules, class rules, race classifieds &amp; TracLap GPS coach
          </div>
        </div>
        <button onClick={handleOpen} className="btn-primary">
          {label}
        </button>
      </div>
    </div>
  );
}
