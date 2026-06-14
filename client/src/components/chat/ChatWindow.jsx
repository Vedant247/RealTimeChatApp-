import UserAvatar from './UserAvatar';
import MessageList from './MessageList';
import ChatComposer from './ChatComposer';

export default function ChatWindow({
  user,
  selectedUser,
  messages,
  currentUserId,
  isLoadingHistory,
  isLoadingMore,
  hasMore,
  isPartnerTyping,
  isConnected,
  isSending,
  error,
  endRef,
  listRef,
  onSend,
  onSendImage,
  onTyping,
  onLoadMore,
  onReact,
  onScroll,
  onBack,
  showBackButton,
}) {
  if (!selectedUser) {
    return (
      <section className="chat-window chat-window--empty">
        <div className="chat-window__hero">
          <div className="chat-window__hero-icon">✦</div>
          <h2>Welcome back, {user?.name?.split(' ')[0]}</h2>
          <p>Pick a contact from the sidebar to start a real-time conversation.</p>
          <ul className="feature-list">
            <li>✓ Read receipts</li>
            <li>✓ Message reactions</li>
            <li>✓ Image sharing</li>
            <li>✓ Typing indicators</li>
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section className="chat-window">
      <header className="chat-window__header">
        {showBackButton && (
          <button type="button" className="chat-window__back" onClick={onBack} aria-label="Back to contacts">
            ←
          </button>
        )}
        <UserAvatar
          name={selectedUser.name}
          profilePic={selectedUser.profilePic}
          size="md"
          showStatus
          isOnline={selectedUser.isOnline}
        />
        <div className="chat-window__meta">
          <h2>{selectedUser.name}</h2>
          <p className={selectedUser.isOnline ? 'status-text status-text--online' : 'status-text status-text--offline'}>
            {isPartnerTyping ? 'Typing...' : selectedUser.isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </header>

      {error && (
        <div className="alert alert-error chat-window__error" role="alert">
          {error}
        </div>
      )}

      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        isLoading={isLoadingHistory}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        isPartnerTyping={isPartnerTyping}
        partnerName={selectedUser.name}
        endRef={endRef}
        listRef={listRef}
        onLoadMore={onLoadMore}
        onReact={onReact}
        onScroll={onScroll}
      />

      <ChatComposer
        onSend={onSend}
        onSendImage={onSendImage}
        onTyping={onTyping}
        disabled={!isConnected}
        isSending={isSending}
      />
    </section>
  );
}
