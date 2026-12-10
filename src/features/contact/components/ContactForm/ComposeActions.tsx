import {
  FaChevronDown,
  FaEllipsisV,
  FaGoogleDrive,
  FaImage,
  FaLink,
  FaLock,
  FaPaperclip,
  FaPen,
  FaRegSmile,
  FaTrash,
} from 'react-icons/fa';

import type { actionLabels } from './contactFormConstants';

interface ComposeActionsProps {
  canSend: boolean;
  isSubmitting: boolean;
  isToolbarVisible: boolean;
  onToggleToolbar: () => void;
  /** Shows an info note for actions this form doesn't support yet. */
  onUnavailableAction: (action: keyof typeof actionLabels) => void;
  onOpenInsertPanel: (panel: 'link' | 'image') => void;
  onInsertText: (text: string) => void;
  onDiscard: () => void;
}

/** Bottom bar of the compose window: Send, formatting toggle and insert actions. */
export function ComposeActions({
  canSend,
  isSubmitting,
  isToolbarVisible,
  onToggleToolbar,
  onUnavailableAction,
  onOpenInsertPanel,
  onInsertText,
  onDiscard,
}: ComposeActionsProps) {
  return (
    <div className="gmail-compose__actions">
      <div className="gmail-compose__send-group">
        <button
          type="submit"
          className="gmail-compose__send"
          disabled={!canSend}
        >
          {isSubmitting ? 'Sending...' : 'Send'}
        </button>
        <button
          type="button"
          className="gmail-compose__send-more"
          aria-label="More send options"
        >
          <FaChevronDown />
        </button>
      </div>

      <button
        type="button"
        className={isToolbarVisible ? 'is-active' : ''}
        onClick={onToggleToolbar}
        aria-label="Toggle formatting options"
      >
        <span>Aa</span>
      </button>
      <button
        type="button"
        onClick={() => onUnavailableAction('attach')}
        aria-label="Attach files"
      >
        <FaPaperclip />
      </button>
      <button
        type="button"
        onClick={() => onOpenInsertPanel('link')}
        aria-label="Insert link"
      >
        <FaLink />
      </button>
      <button
        type="button"
        onClick={() => onInsertText(' :-)')}
        aria-label="Insert emoji"
      >
        <FaRegSmile />
      </button>
      <button
        type="button"
        onClick={() => onUnavailableAction('drive')}
        aria-label="Insert from Drive"
      >
        <FaGoogleDrive />
      </button>
      <button
        type="button"
        onClick={() => onOpenInsertPanel('image')}
        aria-label="Insert image"
      >
        <FaImage />
      </button>
      <button
        type="button"
        onClick={() => onUnavailableAction('confidential')}
        aria-label="Confidential mode"
      >
        <FaLock />
      </button>
      <button
        type="button"
        onClick={() => onUnavailableAction('pen')}
        aria-label="Insert signature"
      >
        <FaPen />
      </button>
      <button
        type="button"
        onClick={() => onUnavailableAction('more')}
        aria-label="More options"
      >
        <FaEllipsisV />
      </button>
      <button
        type="button"
        className="gmail-compose__discard"
        onClick={onDiscard}
        aria-label="Discard draft"
      >
        <FaTrash />
      </button>
    </div>
  );
}
