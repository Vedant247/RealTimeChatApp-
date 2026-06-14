import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { groupMessagesByDate } from '../../utils/formatTime';

export default function MessageList({
  messages,
  currentUserId,
  isLoading,
  isLoadingMore,
  hasMore,
  isPartnerTyping,
  partnerName,
  endRef,
  listRef,
  onLoadMore,
  onReact,
  onScroll,
}) {
  const topRef = useRef(null);
  const groups = groupMessagesByDate(messages);

  useEffect(() => {
    const node = topRef.current;
    if (!node || !hasMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onLoadMore?.();
      },
      { root: listRef?.current, threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore, listRef]);

  if (isLoading) {
    return (
      <div className="message-list message-list--center">
        <div className="message-list__loader">
          <span className="spinner" />
          <p>Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (messages.length === 0 && !isPartnerTyping) {
    return (
      <div className="message-list message-list--center">
        <div className="message-list__empty">
          <span className="message-list__empty-icon">💬</span>
          <h3>Start the conversation</h3>
          <p>Send a message to {partnerName} to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list" ref={listRef} onScroll={onScroll}>
      <div ref={topRef} className="message-list__top-sentinel">
        {isLoadingMore && (
          <div className="message-list__load-more">
            <span className="spinner spinner--sm" />
            <span>Loading older messages...</span>
          </div>
        )}
        {!isLoadingMore && hasMore && (
          <button type="button" className="message-list__load-btn" onClick={onLoadMore}>
            Load older messages
          </button>
        )}
      </div>

      {groups.map((group) => (
        <section key={group.label} className="message-group">
          <div className="message-group__divider">
            <span>{group.label}</span>
          </div>
          {group.messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={String(message.sender.id) === String(currentUserId)}
              onReact={onReact}
            />
          ))}
        </section>
      ))}

      {isPartnerTyping && <TypingIndicator name={partnerName} />}

      <div ref={endRef} className="message-list__anchor" />
    </div>
  );
}
