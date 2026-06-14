import { PICKER_EMOJIS } from '../../utils/socketEvents';

export default function EmojiPicker({ onSelect, onClose }) {
  return (
    <div className="emoji-picker" role="listbox" aria-label="Emoji picker">
      <div className="emoji-picker__grid">
        {PICKER_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            className="emoji-picker__btn"
            onClick={() => {
              onSelect(emoji);
              onClose?.();
            }}
            aria-label={`Insert ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
