'use client';

import React, { useState } from 'react';

interface Props {
  deepPath?: string;
  label?: string;
  compact?: boolean;
}

const DEFAULT_IOS_STORE_URL =
  'https://apps.apple.com/app/cotton-rooster/id6836520338';

export function AppGateCta({
  deepPath = '',
  label = 'Open in Cotton Rooster App',
  compact = false
}: Props) {
  const [showAndroidModal, setShowAndroidModal] = useState(false);

  const rawIosUrl = (process.env.NEXT_PUBLIC_IOS_STORE_URL || '').trim();
  const iosUrl = rawIosUrl.includes('/id') ? rawIosUrl : DEFAULT_IOS_STORE_URL;

  const rawAndroidUrl = (process.env.NEXT_PUBLIC_ANDROID_STORE_URL || '').trim();
  const androidUrl = rawAndroidUrl.includes('details?id=') ? rawAndroidUrl : '';

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isAndroid = /Android/i.test(ua);

    if (isAndroid) {
      if (androidUrl) {
        window.location.href = androidUrl;
        return;
      }
      setShowAndroidModal(true);
      return;
    }

    window.location.href = iosUrl;
  };

  const androidModal = showAndroidModal ? (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => setShowAndroidModal(false)}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 100
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#0f172a',
          color: '#f8fafc',
          border: '1px solid #334155',
          borderRadius: 14,
          padding: 20,
          maxWidth: 340,
          width: '100%',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
        }}
      >
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>
          Android App Coming Soon
        </div>
        <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.45, margin: '0 0 16px' }}>
          Cotton Rooster is live now on iPhone. Our Android release for Google Play is on the way.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', alignItems: 'center' }}>
          <a
            href={iosUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: 13,
              color: '#94a3b8',
              textDecoration: 'underline',
              marginRight: 'auto'
            }}
          >
            View iOS App
          </a>
          <button
            type="button"
            onClick={() => setShowAndroidModal(false)}
            className="btn-primary"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={handleOpen}
          className="btn-accent"
          data-deep-path={deepPath || undefined}
        >
          {label}
        </button>
        {androidModal}
      </>
    );
  }

  return (
    <>
      <div className="sticky-bar">
        <div className="sticky-inner">
          <div>
            <strong style={{ color: '#fff', fontSize: 15 }}>Cotton Rooster</strong>
            <div style={{ color: '#94a3b8', fontSize: 12 }}>
              Track schedules, class rules, race classifieds &amp; TracLap GPS coach
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpen}
            className="btn-primary"
            data-deep-path={deepPath || undefined}
          >
            {label}
          </button>
        </div>
      </div>
      {androidModal}
    </>
  );
}
