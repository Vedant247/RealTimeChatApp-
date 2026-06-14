import { useRef, useState } from 'react';
import EmojiPicker from './EmojiPicker';

export default function ChatComposer({
  onSend,
  onSendImage,
  onTyping,
  disabled,
  isSending,
}) {
  const [draft, setDraft] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const fileRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!draft.trim() || disabled || isSending) return;

    const text = draft;
    setDraft('');
    setShowEmoji(false);
    onTyping('');
    await onSend({ content: text, type: 'text' });
  }

  function handleChange(event) {
    const value = event.target.value;
    setDraft(value);
    onTyping(value);
  }

  function insertEmoji(emoji) {
    setDraft((prev) => `${prev}${emoji}`);
    onTyping(`${draft}${emoji}`);
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file || disabled || isSending) return;

    event.target.value = '';
    await onSendImage(file);
  }

  return (
    <form className="chat-composer" onSubmit={handleSubmit}>
      <div className="chat-composer__tools">
        <button
          type="button"
          className="chat-composer__tool"
          onClick={() => setShowEmoji((v) => !v)}
          aria-label="Open emoji picker"
        >
          😊
        </button>
        <button
          type="button"
          className="chat-composer__tool"
          onClick={() => fileRef.current?.click()}
          disabled={disabled || isSending}
          aria-label="Upload image"
        >
          📷
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileChange}
        />
      </div>

      <div className="chat-composer__field">
        {showEmoji && (
          <EmojiPicker onSelect={insertEmoji} onClose={() => setShowEmoji(false)} />
        )}
        <input
          type="text"
          value={draft}
          onChange={handleChange}
          placeholder="Write a message..."
          disabled={disabled || isSending}
          maxLength={2000}
          aria-label="Message input"
        />
      </div>

      <button
        type="submit"
        className="chat-composer__send"
        disabled={disabled || isSending || !draft.trim()}
        aria-label="Send message"
      >
        {isSending ? (
          <span className="spinner spinner--sm" />
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        )}
      </button>
    </form>
  );
}
