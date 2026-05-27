
import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { Notification, User } from '../../types';
import { BellIcon, CheckCircleIcon } from '../icons';

interface NotificationBellProps {
  user: User;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ user }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      // Fix: api.getNotifications in services/api.ts does not take arguments
      const data = await api.getNotifications();
      setNotifications(data);
    };
    fetchNotifications();
  }, [user.id]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const startCloseTimer = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setIsPanelVisible(false);
    }, 5000); // 5 seconds
  };

  const clearCloseTimer = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const handleBellClick = () => {
    const willBeVisible = !isPanelVisible;
    setIsPanelVisible(willBeVisible);

    // If opening the dropdown and there are unread items
    if (willBeVisible && unreadCount > 0) {
      // Optimistically update UI
      const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
      setNotifications(updatedNotifications);
      
      // Fix: api.markNotificationsAsRead in services/api.ts does not take arguments
      api.markNotificationsAsRead();
    }

    // Manage timer
    if (willBeVisible) {
        startCloseTimer();
    } else {
        clearCloseTimer();
    }
  };

  // Cleanup timer on component unmount
  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  return (
    <div className="relative">
      <button onClick={handleBellClick} className={`relative text-brand-accent hover:text-amber-300 transition-colors ${unreadCount > 0 ? 'animate-ring' : ''}`}>
        <BellIcon />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white animate-fade-in">
            {unreadCount}
          </span>
        )}
      </button>

      {/* The wrapper is needed for positioning, the inner div handles animations */}
      <div 
        className={`fixed top-20 left-1/2 -translate-x-1/2 w-11/12 max-w-md z-20 transition-all duration-300 ease-in-out
                    ${isPanelVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
        onMouseEnter={clearCloseTimer}
        onMouseLeave={startCloseTimer}
      >
        <div className="bg-white/90 backdrop-blur-xl border border-border-strong rounded shadow-2xl overflow-hidden">
            <div className="p-3 font-semibold text-gray-900 border-b border-border-default bg-slate-50/50 text-[14px]">Notifications</div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.length > 0 ? (
                notifications.map(notif => (
                    <div key={notif.id} className={`p-3 border-b border-gray-100/80 last:border-b-0 flex items-start gap-3 hover:bg-slate-50`}>
                    <div className="w-2 h-2 rounded-full bg-brand-secondary/50 mt-1.5 flex-shrink-0"></div>
                    <div className="flex-grow">
                        <p className="text-[13px] text-gray-700 break-words">{notif.message}</p>
                        <p className="text-[11px] text-gray-500 mt-1">{notif.timestamp ? new Date(notif.timestamp).toLocaleString() : ''}</p>
                    </div>
                    </div>
                ))
                ) : (
                <div className="p-8 text-center text-gray-500">
                    <CheckCircleIcon className="w-8 h-8 mx-auto text-slate-200" />
                    <p className="mt-2 text-[13px] font-medium">No new notifications.</p>
                </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationBell;
