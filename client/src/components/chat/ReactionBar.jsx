import { QUICK_EMOJIS } from '../../utils/socketEvents';

export default function ReactionBar({ reactions = [], onReact, isOwn }) {
  const grouped = reactions.reduce((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = [];
    acc[r.emoji].push(r);
    return acc;
  }, {});

  return (
    <div className={`reaction-bar ${isOwn ? 'reaction-bar--own' : ''}`}>
      {Object.entries(grouped).map(([emoji, users]) => (
        <button
          key={emoji}
          type="button"
          className="reaction-bar__chip"
          onClick={() => onReact(emoji)}
          title={users.map((u) => u.userName).join(', ')}
        >
          {emoji} <span>{users.length}</span>
        </button>
      ))}

      <div className="reaction-bar__quick">
        {QUICK_EMOJIS.slice(0, 4).map((emoji) => (
          <button
            key={emoji}
            type="button"
            className="reaction-bar__add"
            onClick={() => onReact(emoji)}
            aria-label={`React with ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
