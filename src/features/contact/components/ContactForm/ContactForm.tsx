import { FaExpandAlt, FaMinus, FaTimes } from 'react-icons/fa';

import {
  useComposeEditor,
  type ComposeSubmitData,
} from '../../hooks/useComposeEditor';
import type { ContactNotifyFn } from '../../types/contact.types';

import { ComposeActions } from './ComposeActions';
import { ComposeFormatToolbar } from './ComposeFormatToolbar';
import { ComposeInsertPanel } from './ComposeInsertPanel';
import { SUBJECT_LIMIT } from './contactFormConstants';

import { links } from '@/config';
import './ContactForm.css';

interface ContactFormProps {
  onSubmit: (data: ComposeSubmitData) => Promise<void>;
  isSubmitting: boolean;
  onClose: () => void;
  notify?: ContactNotifyFn;
}

/**
 * Gmail-style compose window. Behaviour (limits, editor commands, link insert,
 * submit) lives in useComposeEditor; this component lays out the pieces.
 */
const ContactForm = ({
  onSubmit,
  isSubmitting,
  onClose,
  notify,
}: ContactFormProps) => {
  const {
    handleSubmit,
    subject,
    handleSubjectBeforeInput,
    handleSubjectChange,
    editorRef,
    handleEditorBeforeInput,
    handleEditorInput,
    saveEditorSelection,
    handleEditorPaste,
    messageRemaining,
    isToolbarVisible,
    runEditorCommand,
    insertPanel,
    activePanelMeta,
    selectedLinkText,
    insertText,
    insertTextValue,
    setInsertTextValue,
    insertValue,
    setInsertValue,
    handleInsertPanelSubmit,
    handleCloseInsertPanel,
    canSend,
    toggleToolbar,
    handleUnavailableAction,
    handleOpenInsertPanel,
  } = useComposeEditor({ onSubmit, isSubmitting, notify });

  return (
    <form className="gmail-compose" onSubmit={handleSubmit}>
      <div className="gmail-compose__header">
        <span>New Message</span>
        <div className="gmail-compose__window-actions">
          <button type="button" aria-label="Minimize compose window">
            <FaMinus />
          </button>
          <button type="button" aria-label="Expand compose window">
            <FaExpandAlt />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close compose window"
          >
            <FaTimes />
          </button>
        </div>
      </div>

      <div className="gmail-compose__field gmail-compose__field--recipient">
        <span>To</span>
        <input value={links.email} disabled aria-label="Recipient email" />
      </div>

      <div className="gmail-compose__field">
        <input
          value={subject}
          onBeforeInput={
            handleSubjectBeforeInput as unknown as React.FormEventHandler<HTMLInputElement>
          }
          onChange={handleSubjectChange}
          maxLength={SUBJECT_LIMIT}
          placeholder="Subject"
          aria-label="Subject"
        />
      </div>

      <div
        ref={editorRef}
        className="gmail-compose__editor"
        contentEditable
        data-placeholder="Write your message"
        onBeforeInput={
          handleEditorBeforeInput as unknown as React.FormEventHandler<HTMLDivElement>
        }
        onInput={handleEditorInput}
        onKeyUp={saveEditorSelection}
        onMouseUp={saveEditorSelection}
        onPaste={handleEditorPaste}
        role="textbox"
        aria-label="Message"
        aria-multiline="true"
        tabIndex={0}
        suppressContentEditableWarning
      />

      <div className="gmail-compose__counter" aria-live="polite">
        {messageRemaining} characters left
      </div>

      {isToolbarVisible && (
        <ComposeFormatToolbar onCommand={runEditorCommand} />
      )}

      {insertPanel && (
        <ComposeInsertPanel
          panel={insertPanel}
          meta={activePanelMeta}
          selectedLinkText={selectedLinkText}
          insertTextValue={insertTextValue}
          onInsertTextChange={setInsertTextValue}
          insertValue={insertValue}
          onInsertValueChange={setInsertValue}
          onApply={handleInsertPanelSubmit}
          onClose={handleCloseInsertPanel}
        />
      )}

      <ComposeActions
        canSend={canSend}
        isSubmitting={isSubmitting}
        isToolbarVisible={isToolbarVisible}
        onToggleToolbar={toggleToolbar}
        onUnavailableAction={handleUnavailableAction}
        onOpenInsertPanel={handleOpenInsertPanel}
        onInsertText={insertText}
        onDiscard={onClose}
      />
    </form>
  );
};

export default ContactForm;
