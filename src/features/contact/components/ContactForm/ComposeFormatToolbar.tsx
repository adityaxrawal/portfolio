import { useCallback } from 'react';
import {
  FaAlignCenter,
  FaAlignLeft,
  FaBold,
  FaChevronDown,
  FaEraser,
  FaFont,
  FaIndent,
  FaItalic,
  FaListOl,
  FaListUl,
  FaOutdent,
  FaQuoteRight,
  FaRedo,
  FaStrikethrough,
  FaUnderline,
  FaUndo,
} from 'react-icons/fa';

import { fontOptions, sizeOptions, textColors } from './contactFormConstants';

interface ComposeFormatToolbarProps {
  /** Runs a document.execCommand on the message editor (restoring its selection). */
  onCommand: (command: string, value?: string | null) => void;
}

/** Rich-text formatting toolbar shown above the compose actions ("Aa" toggle). */
export function ComposeFormatToolbar({ onCommand }: ComposeFormatToolbarProps) {
  // Keep the editor's text selection when clicking toolbar buttons
  // (selects/inputs still need the default mousedown to open/focus).
  const handleToolbarMouseDown = useCallback((event: React.MouseEvent) => {
    const target = event.target as Element;
    if (target.closest('select') || target.closest('input')) {
      return;
    }

    event.preventDefault();
  }, []);

  return (
    <div
      className="gmail-compose__format-toolbar"
      aria-label="Formatting toolbar"
      onMouseDown={handleToolbarMouseDown}
      role="toolbar"
    >
      <button type="button" onClick={() => onCommand('undo')} aria-label="Undo">
        <FaUndo />
      </button>
      <button type="button" onClick={() => onCommand('redo')} aria-label="Redo">
        <FaRedo />
      </button>
      <span className="gmail-compose__toolbar-divider" />
      <label className="gmail-compose__select">
        <select
          defaultValue={fontOptions[0].value}
          onChange={(event) => onCommand('fontName', event.target.value)}
          aria-label="Font family"
        >
          {fontOptions.map((font) => (
            <option key={font.value} value={font.value}>
              {font.label}
            </option>
          ))}
        </select>
        <FaChevronDown />
      </label>
      <label className="gmail-compose__select gmail-compose__select--compact">
        <select
          defaultValue={sizeOptions[0].value}
          onChange={(event) => onCommand('formatBlock', event.target.value)}
          aria-label="Text size"
        >
          {sizeOptions.map((size) => (
            <option key={size.value} value={size.value}>
              {size.label}
            </option>
          ))}
        </select>
        <FaChevronDown />
      </label>
      <span className="gmail-compose__toolbar-divider" />
      <button type="button" onClick={() => onCommand('bold')} aria-label="Bold">
        <FaBold />
      </button>
      <button
        type="button"
        onClick={() => onCommand('italic')}
        aria-label="Italic"
      >
        <FaItalic />
      </button>
      <button
        type="button"
        onClick={() => onCommand('underline')}
        aria-label="Underline"
      >
        <FaUnderline />
      </button>
      <button
        type="button"
        onClick={() => onCommand('strikeThrough')}
        aria-label="Strikethrough"
      >
        <FaStrikethrough />
      </button>
      <div className="gmail-compose__color-group" aria-label="Text color">
        <FaFont />
        {textColors.map((color) => (
          <button
            key={color}
            type="button"
            className="gmail-compose__swatch"
            style={{ '--compose-swatch': color } as React.CSSProperties}
            onClick={() => onCommand('foreColor', color)}
            aria-label={`Use color ${color}`}
          />
        ))}
      </div>
      <span className="gmail-compose__toolbar-divider" />
      <button
        type="button"
        onClick={() => onCommand('justifyLeft')}
        aria-label="Align left"
      >
        <FaAlignLeft />
      </button>
      <button
        type="button"
        onClick={() => onCommand('justifyCenter')}
        aria-label="Align center"
      >
        <FaAlignCenter />
      </button>
      <button
        type="button"
        onClick={() => onCommand('insertOrderedList')}
        aria-label="Numbered list"
      >
        <FaListOl />
      </button>
      <button
        type="button"
        onClick={() => onCommand('insertUnorderedList')}
        aria-label="Bulleted list"
      >
        <FaListUl />
      </button>
      <button
        type="button"
        onClick={() => onCommand('outdent')}
        aria-label="Decrease indent"
      >
        <FaOutdent />
      </button>
      <button
        type="button"
        onClick={() => onCommand('indent')}
        aria-label="Increase indent"
      >
        <FaIndent />
      </button>
      <button
        type="button"
        onClick={() => onCommand('formatBlock', 'blockquote')}
        aria-label="Quote"
      >
        <FaQuoteRight />
      </button>
      <button
        type="button"
        onClick={() => onCommand('removeFormat')}
        aria-label="Remove formatting"
      >
        <FaEraser />
      </button>
    </div>
  );
}
