import {
  memo,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  DAILY_CONTACT_LIMIT,
  getContactRateStatus,
  recordContactMailSent,
} from '../../services/contactRateLimit';
import type { AlertType } from '../../types/contact.types';
import ContactForm from '../ContactForm';

import { useSharedState } from '@/app';
import Alert from '@/components/ui/Alert';
import { useAlert } from '@/hooks';
import { createFormSubmitter } from '@/utils';

import './ContactInfo.css';

export interface ContactInfoProps {
  open: boolean;
  onClose: () => void;
}

const ContactInfo = memo(({ open, onClose }: ContactInfoProps) => {
  const { isDarkTheme } = useSharedState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { alert, showAlert, showSuccess, showError, showWarning, clearAlert } =
    useAlert();

  useEffect(() => {
    if (!open) {
      clearAlert();
    }
  }, [open, clearAlert]);

  const dialogRef = useRef<HTMLDialogElement>(null);
  // Latest onClose for the native listener, without re-running the open effect.
  const requestClose = useEffectEvent(() => onClose());

  // Open as a native modal dialog: the browser traps focus, makes the page
  // behind inert and fires `cancel` on Escape. Layout effect so it is modal
  // before the first paint.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return undefined;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (!dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
    // Intentional initial focus: the Subject field ("To" is fixed/disabled).
    dialog.querySelector<HTMLElement>('input:not([disabled])')?.focus();

    // Click on the dimmed area around the compose window (the dialog element
    // itself, not its content) closes it. Keyboard users close with Escape.
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) requestClose();
    };
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('click', handleBackdropClick);
      if (dialog.open) dialog.close();
      // Return focus to whatever opened the modal (e.g. the contact button).
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [open]);

  // Escape: keep React in control of closing instead of the browser.
  const handleCancel = useCallback(
    (event: React.SyntheticEvent<HTMLDialogElement>) => {
      event.preventDefault();
      onClose();
    },
    [onClose],
  );

  const handleFormSubmit = useCallback(
    async (formData: {
      recipient: string;
      subject: string;
      message: string;
      formattedMessage: string;
    }) => {
      setIsSubmitting(true);

      try {
        const rateStatus = await getContactRateStatus();

        if (!rateStatus.allowed) {
          showWarning(
            `Daily send limit reached. You can send ${DAILY_CONTACT_LIMIT} messages per day.`,
          );
          return;
        }

        const submitForm = createFormSubmitter(showSuccess, showError, onClose);
        const wasSent = await submitForm({
          ...formData,
          name: 'Portfolio visitor',
          email: 'portfolio.visitor@adityarawal.com',
          phone: '',
          clientIp: rateStatus.ipAddress,
          dailyLimit: rateStatus.limit,
        });

        if (wasSent) {
          const nextLimit = recordContactMailSent(rateStatus.ipAddress);

          if (nextLimit.remaining > 0) {
            showSuccess(
              `Message sent. ${nextLimit.remaining} sends left today.`,
            );
          }
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [onClose, showError, showSuccess, showWarning],
  );

  const notify = useCallback(
    (message: string, type: AlertType = 'info') => {
      showAlert(message, type);
    },
    [showAlert],
  );

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="contact-modal-backdrop"
      aria-labelledby="contact-compose-title"
      onCancel={handleCancel}
      onClose={onClose}
    >
      {/* Inside the dialog: a modal dialog renders in the top layer and makes
          everything outside it inert, so the alert must live in here. */}
      {alert.message && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={clearAlert}
          duration={alert.duration}
          theme={isDarkTheme ? 'dark' : 'light'}
        />
      )}

      <div
        className={`contact-info-modal contact-compose-modal ${
          isDarkTheme ? 'dark' : 'light'
        }`}
      >
        <h2 id="contact-compose-title" className="sr-only">
          Compose message
        </h2>
        <ContactForm
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          onClose={onClose}
          notify={notify}
        />
      </div>
    </dialog>
  );
});

ContactInfo.displayName = 'ContactInfo';

export default ContactInfo;
