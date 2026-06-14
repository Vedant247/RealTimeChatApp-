import { getInitials } from '../../utils/formatTime';

export default function UserAvatar({ name, profilePic, size = 'md', showStatus, isOnline }) {
  const sizeClass = size === 'sm' ? 'avatar--sm' : size === 'lg' ? 'avatar--lg' : 'avatar--md';

  return (
    <div className={`avatar ${sizeClass}`}>
      {profilePic ? (
        <img src={profilePic} alt={name} className="avatar__img" />
      ) : (
        <span className="avatar__initials">{getInitials(name)}</span>
      )}
      {showStatus && (
        <span
          className={`avatar__status ${isOnline ? 'avatar__status--online' : 'avatar__status--offline'}`}
          aria-label={isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
}
