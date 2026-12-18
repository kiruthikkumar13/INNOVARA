import React, { useEffect, useRef, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePlatformData } from '../../context/PlatformDataContext';

export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { notifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } =
    usePlatformData();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', onOutside);
      document.addEventListener('keydown', onKey);
    }
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadNotificationCount > 0 ? `, ${unreadNotificationCount} unread` : ''}`}
        aria-expanded={open}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#102A43] hover:bg-[#F6F8FA] transition-colors cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadNotificationCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#15966B] px-1 text-[10px] font-semibold text-white tabular-nums">
            {unreadNotificationCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[340px] max-w-[calc(100vw-2rem)] rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0]">
            <p className="text-sm font-semibold text-[#102A43]">Notifications</p>
            {unreadNotificationCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#15966B] hover:text-[#117d59] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#E2E8F0]">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[#64748B]">No notifications yet.</p>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(item.id);
                    setOpen(false);
                    navigate(item.linkTo);
                  }}
                  className={`w-full text-left px-4 py-3.5 hover:bg-[#F6F8FA] transition-colors cursor-pointer ${
                    item.read ? 'bg-white' : 'bg-[#15966B]/[0.04]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className={`text-sm ${item.read ? 'font-medium text-[#172B3A]' : 'font-semibold text-[#102A43]'}`}>
                      {item.title}
                    </p>
                    <span className="text-[11px] text-[#64748B] whitespace-nowrap shrink-0 tabular-nums">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{item.description}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
