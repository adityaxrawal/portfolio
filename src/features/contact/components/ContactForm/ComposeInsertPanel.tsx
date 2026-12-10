import { useEffect, useRef } from 'react';
import { FaTimes } from 'react-icons/fa';

interface PanelMeta {
  title: string;
  urlLabel: string;
  urlPlaceholder: string;
}

interface ComposeInsertPanelProps {
  /** Which panel is open ('link' | 'image'); refocuses when it changes. */
  panel: string;
  meta: PanelMeta | null;
  /** Text the user had selected in the message; when set, only a URL is asked for. */
  selectedLinkText: string;
  insertTextValue: string;
  onInsertTextChange: (value: string) => void;
  insertValue: string;
  onInsertValueChange: (value: string) => void;
  onApply: (event?: React.SyntheticEvent) => void;
  onClose: () => void;
}

/** Inline panel for inserting a link (or image link) into the message. */
export function ComposeInsertPanel({
  panel,
  meta,
  selectedLinkText,
  insertTextValue,
  onInsertTextChange,
  insertValue,
  onInsertValueChange,
  onApply,
  onClose,
}: ComposeInsertPanelProps) {
  const insertInputRef = useRef<HTMLInputElement>(null);
  const insertTextInputRef = useRef<HTMLInputElement>(null);
  const hasSelectedLinkText = selectedLinkText.trim().length > 0;

  // Focus the first field the user needs to fill in.
  useEffect(() => {
    if (hasSelectedLinkText) {
      insertInputRef.current?.focus();
    } else {
      insertTextInputRef.current?.focus();
    }
  }, [hasSelectedLinkText, panel]);

  return (
    <div className="gmail-compose__insert-panel">
      <div className="gmail-compose__insert-panel-inner">
        <div className="gmail-compose__insert-panel-copy">
          <span>{meta?.title}</span>
          <small>
            {hasSelectedLinkText
              ? `Selected text: "${selectedLinkText}"`
              : 'Add display text and a URL. This only inserts into the message.'}
          </small>
        </div>
        {!hasSelectedLinkText && (
          <label className="gmail-compose__insert-field">
            <span>Text to display</span>
            <input
              ref={insertTextInputRef}
              value={insertTextValue}
              onChange={(event) => onInsertTextChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  onApply(event);
                }
              }}
              placeholder="Text shown in the message"
            />
          </label>
        )}
        <label className="gmail-compose__insert-field">
          <span>{meta?.urlLabel}</span>
          <input
            ref={insertInputRef}
            value={insertValue}
            onChange={(event) => onInsertValueChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                onApply(event);
              }
            }}
            placeholder={meta?.urlPlaceholder}
          />
        </label>
        <div className="gmail-compose__insert-actions">
          <button type="button" onClick={onApply}>
            Apply
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close insert panel"
          >
            <FaTimes />
          </button>
        </div>
      </div>
    </div>
  );
}
