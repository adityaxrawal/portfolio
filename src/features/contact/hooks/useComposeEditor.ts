/**
 * useComposeEditor — behaviour of the Gmail-style compose window.
 *
 * Owns the subject/message character limits (with rate-limited warnings),
 * rich-text editor commands, the link/image insert flow and form submission.
 * ContactForm and its subcomponents only render what this returns.
 */
import { useCallback, useRef } from 'react';

import {
  actionLabels,
  LIMIT_WARNING_COOLDOWN,
  MESSAGE_LIMIT,
  panelMeta,
  SUBJECT_LIMIT,
} from '../components/ContactForm/contactFormConstants';
import {
  escapeHtml,
  getEditorText,
  normalizeUrl,
} from '../components/ContactForm/contactFormUtils';
import type { ContactNotifyFn } from '../types/contact.types';

import { useContactFormState } from './useContactFormState';
import { useRichTextEditor } from './useRichTextEditor';

import { links } from '@/config';

export interface ComposeSubmitData {
  recipient: string;
  subject: string;
  message: string;
  formattedMessage: string;
}

interface UseComposeEditorOptions {
  onSubmit: (data: ComposeSubmitData) => Promise<void>;
  isSubmitting: boolean;
  notify?: ContactNotifyFn;
}

export function useComposeEditor({
  onSubmit,
  isSubmitting,
  notify,
}: UseComposeEditorOptions) {
  const warningTimesRef = useRef<Record<string, number>>({});

  const {
    subject,
    setSubject,
    setMessageLength,
    isToolbarVisible,
    setIsToolbarVisible,
    insertPanel,
    setInsertPanel,
    insertTextValue,
    setInsertTextValue,
    insertValue,
    setInsertValue,
    selectedLinkText,
    setSelectedLinkText,
    messageRemaining,
    canSend,
  } = useContactFormState(isSubmitting);

  const {
    editorRef,
    savedRangeRef,
    syncMessageState,
    getMessageSelection,
    saveEditorSelection,
  } = useRichTextEditor(setMessageLength);

  const activePanelMeta = insertPanel
    ? panelMeta[insertPanel as keyof typeof panelMeta]
    : null;

  const showLimitedWarning = useCallback(
    (key: string, message: string) => {
      const now = Date.now();

      if (now - (warningTimesRef.current[key] || 0) < LIMIT_WARNING_COOLDOWN) {
        return;
      }

      warningTimesRef.current[key] = now;
      notify?.(message, 'warning');
    },
    [notify],
  );

  const clearInsertPanel = useCallback(() => {
    setInsertPanel(null);
    setInsertValue('');
    setInsertTextValue('');
    setSelectedLinkText('');
  }, [setInsertPanel, setInsertTextValue, setInsertValue, setSelectedLinkText]);

  const restoreEditorSelection = useCallback(() => {
    if (!savedRangeRef.current) {
      editorRef.current?.focus();
      return;
    }

    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(savedRangeRef.current!);
  }, [editorRef, savedRangeRef]);

  const runEditorCommand = useCallback(
    (command: string, value: string | null = null) => {
      restoreEditorSelection();
      editorRef.current?.focus();
      document.execCommand(command, false, value ?? undefined);
      syncMessageState();
    },
    [editorRef, restoreEditorSelection, syncMessageState],
  );

  const insertText = useCallback(
    (text: string) => {
      editorRef.current?.focus();
      document.execCommand('insertText', false, text);
      syncMessageState();
    },
    [editorRef, syncMessageState],
  );

  const handleUnavailableAction = useCallback(
    (action: keyof typeof actionLabels) => {
      notify?.(actionLabels[action], 'info');
    },
    [notify],
  );

  const handleSubjectBeforeInput = useCallback(
    (event: InputEvent) => {
      if (!event.data || subject.length + event.data.length <= SUBJECT_LIMIT) {
        return;
      }

      event.preventDefault();
      showLimitedWarning(
        'subject-limit',
        `Subject can be up to ${SUBJECT_LIMIT} characters.`,
      );
    },
    [showLimitedWarning, subject.length],
  );

  const handleSubjectChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextSubject = event.target.value.slice(0, SUBJECT_LIMIT);

      setSubject(nextSubject);

      if (nextSubject.length === SUBJECT_LIMIT) {
        showLimitedWarning(
          'subject-limit',
          `Subject can be up to ${SUBJECT_LIMIT} characters.`,
        );
      }
    },
    [setSubject, showLimitedWarning],
  );

  const handleEditorBeforeInput = useCallback(
    (event: InputEvent) => {
      if (
        event.inputType?.startsWith('delete') ||
        event.inputType?.startsWith('history') ||
        event.inputType === 'formatBold' ||
        event.inputType === 'formatItalic' ||
        event.inputType === 'formatUnderline'
      ) {
        return;
      }

      const currentLength = getEditorText(editorRef.current).length;
      const incomingText =
        event.data ?? (event.inputType === 'insertParagraph' ? '\n' : '');
      const remaining = MESSAGE_LIMIT - currentLength;

      if (remaining <= 0) {
        event.preventDefault();
        showLimitedWarning(
          'message-limit',
          `Message can be up to ${MESSAGE_LIMIT} characters.`,
        );
        return;
      }

      if (incomingText.length > remaining) {
        event.preventDefault();
        insertText(incomingText.slice(0, remaining));
        showLimitedWarning(
          'message-limit',
          `Message can be up to ${MESSAGE_LIMIT} characters.`,
        );
      }
    },
    [editorRef, insertText, showLimitedWarning],
  );

  const handleEditorInput = useCallback(() => {
    const length = getEditorText(editorRef.current).length;

    if (length >= MESSAGE_LIMIT) {
      showLimitedWarning(
        'message-limit',
        `Message can be up to ${MESSAGE_LIMIT} characters.`,
      );
    }

    setMessageLength(Math.min(length, MESSAGE_LIMIT));
  }, [editorRef, setMessageLength, showLimitedWarning]);

  const handleEditorPaste = useCallback(
    (event: React.ClipboardEvent) => {
      event.preventDefault();

      const pastedText = event.clipboardData.getData('text/plain');
      const currentLength = getEditorText(editorRef.current).length;
      const remaining = MESSAGE_LIMIT - currentLength;

      if (remaining <= 0) {
        showLimitedWarning(
          'message-limit',
          `Message can be up to ${MESSAGE_LIMIT} characters.`,
        );
        return;
      }

      insertText(pastedText.slice(0, remaining));

      if (pastedText.length > remaining) {
        showLimitedWarning(
          'message-limit',
          `Message can be up to ${MESSAGE_LIMIT} characters.`,
        );
      }
    },
    [editorRef, insertText, showLimitedWarning],
  );

  const handleOpenInsertPanel = useCallback(
    (panel: string) => {
      const messageSelection = getMessageSelection();
      const selectedText = messageSelection?.text.trim() || '';

      savedRangeRef.current = messageSelection?.range || null;
      setInsertValue('');
      setInsertTextValue('');
      setSelectedLinkText(selectedText);
      setInsertPanel((currentPanel) => (currentPanel === panel ? null : panel));
    },
    [
      getMessageSelection,
      savedRangeRef,
      setInsertPanel,
      setInsertTextValue,
      setInsertValue,
      setSelectedLinkText,
    ],
  );

  const handleInsertPanelSubmit = useCallback(
    (event?: React.SyntheticEvent) => {
      event?.preventDefault();

      const url = normalizeUrl(insertValue);
      const displayText = (selectedLinkText || insertTextValue).trim();

      if (!url) {
        notify?.('Paste a valid link first.', 'warning');
        return;
      }

      if (!displayText) {
        notify?.('Add the text to display for this link.', 'warning');
        return;
      }

      restoreEditorSelection();

      if (selectedLinkText) {
        runEditorCommand('createLink', url);
      } else {
        const currentLength = getEditorText(editorRef.current).length;
        const remaining = MESSAGE_LIMIT - currentLength;

        if (remaining <= 0) {
          showLimitedWarning(
            'message-limit',
            `Message can be up to ${MESSAGE_LIMIT} characters.`,
          );
          return;
        }

        const safeDisplayText = displayText.slice(0, remaining);

        if (safeDisplayText.length < displayText.length) {
          showLimitedWarning(
            'message-limit',
            `Message can be up to ${MESSAGE_LIMIT} characters.`,
          );
        }

        runEditorCommand(
          'insertHTML',
          `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            safeDisplayText,
          )}</a>`,
        );
      }

      clearInsertPanel();
      syncMessageState();
    },
    [
      clearInsertPanel,
      editorRef,
      insertTextValue,
      insertValue,
      notify,
      restoreEditorSelection,
      runEditorCommand,
      selectedLinkText,
      showLimitedWarning,
      syncMessageState,
    ],
  );

  const handleCloseInsertPanel = useCallback(() => {
    clearInsertPanel();
    editorRef.current?.focus();
  }, [clearInsertPanel, editorRef]);

  const toggleToolbar = useCallback(
    () => setIsToolbarVisible((visible) => !visible),
    [setIsToolbarVisible],
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();

      const trimmedSubject = subject.trim();
      const messageText = getEditorText(editorRef.current).trim();

      if (!trimmedSubject) {
        notify?.('Add a subject before sending.', 'warning');
        return;
      }

      if (!messageText) {
        notify?.('Write a message before sending.', 'warning');
        return;
      }

      await onSubmit({
        recipient: links.email,
        subject: trimmedSubject,
        message: messageText,
        formattedMessage: editorRef.current?.innerHTML || messageText,
      });
    },
    [editorRef, notify, onSubmit, subject],
  );

  return {
    // state
    subject,
    messageRemaining,
    canSend,
    isToolbarVisible,
    insertPanel,
    activePanelMeta,
    selectedLinkText,
    insertTextValue,
    setInsertTextValue,
    insertValue,
    setInsertValue,
    // editor
    editorRef,
    saveEditorSelection,
    runEditorCommand,
    insertText,
    // handlers
    handleUnavailableAction,
    handleSubjectBeforeInput,
    handleSubjectChange,
    handleEditorBeforeInput,
    handleEditorInput,
    handleEditorPaste,
    handleOpenInsertPanel,
    handleInsertPanelSubmit,
    handleCloseInsertPanel,
    toggleToolbar,
    handleSubmit,
  };
}
