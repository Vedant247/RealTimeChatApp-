import { useState } from 'react';
import { formatMessageTime } from '../../utils/formatTime';
import { resolveMediaUrl } from '../../utils/media';
import ReactionBar from './ReactionBar';

export default function MessageBubble({ message, isOwn, onReact }) {
  const [showActions, setShowActions] = useState(false);
  const isImage = message.type === 'image' && message.imageUrl;

  return (
    <div
      className={`message-row ${isOwn ? 'message-row--own' : 'message-row--other'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`message-bubble ${isOwn ? 'message-bubble--own' : 'message-bubble--other'}`}>
        {isImage ? (
          <a href={resolveMediaUrl(message.imageUrl)} target="_blank" rel="noreferrer" className="message-bubble__image-link">
            <img
              src={resolveMediaUrl(message.imageUrl)}
              alt="Shared"
              className="message-bubble__image"
              loading="lazy"
            />
          </a>
        ) : (
          <p className="message-bubble__text">{message.content}</p>
        )}

        <div className="message-bubble__meta">
          <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>
          {isOwn && (
            <span className={`read-receipt ${message.readAt ? 'read-receipt--read' : ''}`} title={message.readAt ? 'Read' : 'Delivered'}>
              {message.readAt ? '✓✓' : '✓'}
            </span>
          )}
        </div>

        {(showActions || message.reactions?.length > 0) && (
          <ReactionBar reactions={message.reactions} onReact={(emoji) => onReact(message.id, emoji)} isOwn={isOwn} />
        )}
      </div>
    </div>
  );
}
