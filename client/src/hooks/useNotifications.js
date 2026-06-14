import { useCallback, useEffect, useRef } from 'react';
import { SOCKET_EVENTS } from '../utils/socketEvents';

export function useNotifications({ socket, enabled = true }) {
  const permissionRef = useRef(typeof Notification !== 'undefined' ? Notification.permission : 'denied');

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return 'unsupported';

    if (Notification.permission === 'granted') {
      permissionRef.current = 'granted';
      return 'granted';
    }

    if (Notification.permission !== 'denied') {
      const result = await Notification.requestPermission();
      permissionRef.current = result;
      return result;
    }

    return Notification.permission;
  }, []);

  useEffect(() => {
    if (!enabled || !socket) return undefined;

    const notify = ({ message }) => {
      if (document.visibilityState === 'visible') return;
      if (permissionRef.current !== 'granted') return;

      const title = message.sender?.name || 'New message';
      const body =
        message.type === 'image'
          ? '📷 Sent an image'
          : message.content?.slice(0, 120) || 'New message';

      try {
        new Notification(title, {
          body,
          icon: '/favicon.svg',
          tag: `msg-${message.id}`,
        });
      } catch {
        // ignore notification errors
      }
    };

    socket.on(SOCKET_EVENTS.MESSAGE_NEW, notify);
    return () => socket.off(SOCKET_EVENTS.MESSAGE_NEW, notify);
  }, [socket, enabled]);

  return { requestPermission, permission: permissionRef.current };
}
