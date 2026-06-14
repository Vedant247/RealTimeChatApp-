import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { useAutoScroll, useChat } from '../hooks/useChat';
import { useTyping } from '../hooks/useTyping';
import { useNotifications } from '../hooks/useNotifications';
import UserSidebar from '../components/chat/UserSidebar';
import ChatWindow from '../components/chat/ChatWindow';
import '../styles/chat.css';

export default function ChatPage() {
  const { user, isAuthenticated } = useAuth();
  const { socket, isConnected, users, isLoadingUsers } = useSocket(isAuthenticated);
  const [selectedUser, setSelectedUser] = useState(null);
  const [mobileView, setMobileView] = useState('sidebar');

  const {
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
  } = useChat({
    socket,
    currentUserId: user?.id,
    selectedUser,
  });

  const { isPartnerTyping, notifyTyping, stopTyping } = useTyping({
    socket,
    currentUserId: user?.id,
    selectedUser,
  });

  const { endRef, handleScroll } = useAutoScroll(
    [messages.length, isPartnerTyping, selectedUser?.userId],
    listRef
  );

  useNotifications({ socket, enabled: isAuthenticated });

  function handleSelectUser(nextUser) {
    setSelectedUser(nextUser);
    setMobileView('chat');
  }

  async function handleSend(payload) {
    stopTyping();
    await sendMessage(payload);
  }

  return (
    <div className={`chat-layout ${mobileView === 'chat' ? 'chat-layout--show-chat' : ''}`}>
      <UserSidebar
        users={users}
        selectedUser={selectedUser}
        onSelectUser={handleSelectUser}
        isLoading={isLoadingUsers}
        isConnected={isConnected}
        mobileOpen={mobileView === 'sidebar'}
      />

      <ChatWindow
        user={user}
        selectedUser={selectedUser}
        messages={messages}
        currentUserId={user?.id}
        isLoadingHistory={isLoadingHistory}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        isPartnerTyping={isPartnerTyping}
        isConnected={isConnected}
        isSending={isSending}
        error={error}
        endRef={endRef}
        listRef={listRef}
        onSend={handleSend}
        onSendImage={sendImage}
        onTyping={notifyTyping}
        onLoadMore={loadMoreMessages}
        onReact={reactToMessage}
        onScroll={handleScroll}
        onBack={() => setMobileView('sidebar')}
        showBackButton={mobileView === 'chat'}
      />
    </div>
  );
}
