import { useCallback, useEffect, useRef, useState } from 'react';
import { getConversation, uploadImage } from '../services/messageService';
import { SOCKET_EVENTS } from '../utils/socketEvents';

const PAGE_SIZE = 30;

function mergeMessage(prev, incoming) {
  const map = new Map(prev.map((m) => [m.id, m]));
  incoming.forEach((m) => map.set(m.id, { ...map.get(m.id), ...m }));
  return [...map.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export function useChat({ socket, currentUserId, selectedUser }) {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      setHasMore(false);
      setNextCursor(null);
      return undefined;
    }

    let cancelled = false;

    async function loadHistory() {
      setIsLoadingHistory(true);
      setError('');

      try {
        const data = await getConversation(selectedUser.userId, { limit: PAGE_SIZE });
        if (!cancelled) {
          setMessages(data.messages);
          setHasMore(data.hasMore);
          setNextCursor(data.nextCursor);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load messages');
        }
      } finally {
        if (!cancelled) setIsLoadingHistory(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [selectedUser]);

  const markAsRead = useCallback(() => {
    if (!socket || !selectedUser) return;

    socket.emit(SOCKET_EVENTS.MESSAGE_READ, { otherUserId: selectedUser.userId });
  }, [socket, selectedUser]);

  useEffect(() => {
    if (!selectedUser || messages.length === 0) return undefined;
    markAsRead();
  }, [selectedUser, messages.length, markAsRead]);

  useEffect(() => {
    if (!socket || !selectedUser || !currentUserId) return undefined;

    const onNewMessage = ({ message }) => {
      const inThread =
        (String(message.sender.id) === String(currentUserId) &&
          String(message.receiver.id) === String(selectedUser.userId)) ||
        (String(message.sender.id) === String(selectedUser.userId) &&
          String(message.receiver.id) === String(currentUserId));

      if (!inThread) return;

      setMessages((prev) => mergeMessage(prev, [message]));

      if (String(message.sender.id) === String(selectedUser.userId)) {
        markAsRead();
      }
    };

    const onReadAck = ({ messages: readMessages }) => {
      setMessages((prev) =>
        prev.map((m) => {
          const updated = readMessages.find((r) => r.id === m.id);
          return updated ? { ...m, readAt: updated.readAt } : m;
        })
      );
    };

    const onReaction = ({ message }) => {
      setMessages((prev) => mergeMessage(prev, [message]));
    };

    const onMessageError = ({ message: msg }) => setError(msg);

    socket.on(SOCKET_EVENTS.MESSAGE_NEW, onNewMessage);
    socket.on(SOCKET_EVENTS.MESSAGE_READ_ACK, onReadAck);
    socket.on(SOCKET_EVENTS.MESSAGE_REACTION, onReaction);
    socket.on(SOCKET_EVENTS.MESSAGE_ERROR, onMessageError);

    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE_NEW, onNewMessage);
      socket.off(SOCKET_EVENTS.MESSAGE_READ_ACK, onReadAck);
      socket.off(SOCKET_EVENTS.MESSAGE_REACTION, onReaction);
      socket.off(SOCKET_EVENTS.MESSAGE_ERROR, onMessageError);
    };
  }, [socket, selectedUser, currentUserId, markAsRead]);

  const loadMoreMessages = useCallback(async () => {
    if (!selectedUser || !hasMore || isLoadingMore || !nextCursor) return;

    setIsLoadingMore(true);
    const container = listRef.current;
    const prevHeight = container?.scrollHeight || 0;

    try {
      const data = await getConversation(selectedUser.userId, {
        limit: PAGE_SIZE,
        before: nextCursor,
      });

      setMessages((prev) => mergeMessage(data.messages, prev));
      setHasMore(data.hasMore);
      setNextCursor(data.nextCursor);

      requestAnimationFrame(() => {
        if (container) {
          container.scrollTop = container.scrollHeight - prevHeight;
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load older messages');
    } finally {
      setIsLoadingMore(false);
    }
  }, [selectedUser, hasMore, isLoadingMore, nextCursor]);

  const sendMessage = useCallback(
    (payload) => {
      if (!socket || !selectedUser || isSending) return Promise.resolve(false);

      const isText = !payload.type || payload.type === 'text';
      if (isText && !payload.content?.trim()) return Promise.resolve(false);

      setIsSending(true);
      setError('');

      return new Promise((resolve) => {
        socket.emit(
          SOCKET_EVENTS.MESSAGE_SEND,
          {
            receiverId: selectedUser.userId,
            content: payload.content || '',
            type: payload.type || 'text',
            imageUrl: payload.imageUrl || null,
          },
          (response) => {
            setIsSending(false);

            if (!response?.success) {
              setError(response?.message || 'Failed to send message');
              resolve(false);
              return;
            }

            setMessages((prev) => mergeMessage(prev, [response.message]));
            resolve(true);
          }
        );
      });
    },
    [socket, selectedUser, isSending]
  );

  const sendImage = useCallback(
    async (file) => {
      try {
        const imageUrl = await uploadImage(file);
        return sendMessage({ type: 'image', imageUrl, content: '' });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to upload image');
        return false;
      }
    },
    [sendMessage]
  );

  const reactToMessage = useCallback(
    (messageId, emoji) => {
      if (!socket) return;

      socket.emit(SOCKET_EVENTS.MESSAGE_REACT, { messageId, emoji }, (response) => {
        if (response?.success) {
          setMessages((prev) => mergeMessage(prev, [response.message]));
        }
      });
    },
    [socket]
  );

  return {
    messages,
    error,
    isSending,
    isLoadingHistory,
    isLoadingMore,
    hasMore,
    listRef,
    loadMoreMessages,
    sendMessage,
    sendImage,
    reactToMessage,
    setError,
  };
}

export function useAutoScroll(deps, listRef, enabled = true) {
  const endRef = useRef(null);
  const shouldStickRef = useRef(true);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    endRef.current?.scrollIntoView({ behavior });
  }, []);

  const handleScroll = useCallback(() => {
    const el = listRef?.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldStickRef.current = distanceFromBottom < 120;
  }, [listRef]);

  useEffect(() => {
    if (enabled && shouldStickRef.current) {
      scrollToBottom(deps?.[0] === 'instant' ? 'instant' : 'smooth');
    }
  }, deps);

  return { endRef, scrollToBottom, handleScroll, shouldStickRef };
}
