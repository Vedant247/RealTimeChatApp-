import UserAvatar from './UserAvatar';

export default function UserSidebar({
  users,
  selectedUser,
  onSelectUser,
  isLoading,
  isConnected,
  mobileOpen,
}) {
  const onlineCount = users.filter((u) => u.isOnline).length;

  return (
    <aside className={`chat-sidebar ${mobileOpen ? 'chat-sidebar--open' : ''}`}>
      <div className="chat-sidebar__header">
        <div>
          <h2>Messages</h2>
          <p>{onlineCount} online · {users.length} contacts</p>
        </div>
        <span
          className={`connection-badge ${isConnected ? 'connection-badge--live' : ''}`}
          title={isConnected ? 'Connected' : 'Reconnecting...'}
        >
          {isConnected ? 'Live' : 'Offline'}
        </span>
      </div>

      <div className="chat-sidebar__search">
        <input type="search" placeholder="Search contacts..." disabled aria-label="Search contacts" />
      </div>

      <div className="chat-sidebar__list">
        {isLoading ? (
          <p className="chat-sidebar__placeholder">Loading contacts...</p>
        ) : users.length === 0 ? (
          <p className="chat-sidebar__placeholder">No contacts yet. Ask teammates to register.</p>
        ) : (
          <ul className="user-list">
            {users.map((user) => (
              <li key={user.userId}>
                <button
                  type="button"
                  className={`user-list__item ${selectedUser?.userId === user.userId ? 'active' : ''}`}
                  onClick={() => onSelectUser(user)}
                >
                  <UserAvatar name={user.name} profilePic={user.profilePic} showStatus isOnline={user.isOnline} />
                  <span className="user-list__info">
                    <strong>{user.name}</strong>
                    <small>{user.isOnline ? 'Online' : 'Offline'}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
