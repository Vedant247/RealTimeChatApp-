import { useCallback, useEffect, useRef, useState } from 'react';
import { SOCKET_EVENTS } from '../utils/socketEvents';

const TYPING_STOP_DELAY = 2000;

export function useTyping({ socket, currentUserId, selectedUser }) {
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const stopTimerRef = useRef(null);

  useEffect(() => {
    setIsPartnerTyping(false);
  }, [selectedUser?.userId]);

  useEffect(() => {
    if (!socket || !selectedUser) return undefined;

    const onTypingStart = ({ userId }) => {
      if (userId === selectedUser.userId) setIsPartnerTyping(true);
    };

    const onTypingStop = ({ userId }) => {
      if (userId === selectedUser.userId) setIsPartnerTyping(false);
    };

    socket.on(SOCKET_EVENTS.TYPING_START, onTypingStart);
    socket.on(SOCKET_EVENTS.TYPING_STOP, onTypingStop);

    return () => {
      socket.off(SOCKET_EVENTS.TYPING_START, onTypingStart);
      socket.off(SOCKET_EVENTS.TYPING_STOP, onTypingStop);
    };
  }, [socket, selectedUser]);

  const stopTyping = useCallback(() => {
    if (!socket || !selectedUser) return;

    clearTimeout(stopTimerRef.current);
    socket.emit(SOCKET_EVENTS.TYPING_STOP, { receiverId: selectedUser.userId });
  }, [socket, selectedUser]);

  const notifyTyping = useCallback(
    (value) => {
      if (!socket || !selectedUser || !value.trim()) {
        stopTyping();
        return;
      }

      socket.emit(SOCKET_EVENTS.TYPING_START, { receiverId: selectedUser.userId });

      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = setTimeout(stopTyping, TYPING_STOP_DELAY);
    },
    [socket, selectedUser, stopTyping]
  );

  useEffect(() => {
    return () => {
      clearTimeout(stopTimerRef.current);
      stopTyping();
    };
  }, [stopTyping]);

  return { isPartnerTyping, notifyTyping, stopTyping };
}
