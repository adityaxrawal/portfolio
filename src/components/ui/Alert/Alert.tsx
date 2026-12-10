import { memo, useEffect, useEffectEvent, useState } from 'react';
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
  FaTimesCircle,
} from 'react-icons/fa';

import './Alert.css';

const ICON_MAP: Record<string, typeof FaInfoCircle> = {
  success: FaCheckCircle,
  error: FaTimesCircle,
  warning: FaExclamationTriangle,
  info: FaInfoCircle,
};

const TITLE_MAP: Record<string, string> = {
  success: 'Done',
  error: 'Needs attention',
  warning: 'Small note',
  info: 'Note',
};

interface AlertProps {
  message: string;
  type?: string;
  title?: string;
  theme?: 'dark' | 'light';
  onClose: () => void;
  duration?: number;
}

const Alert = ({
  message,
  type = 'info',
  title,
  theme = 'dark',
  onClose,
  duration = 3000,
}: AlertProps) => {
  // Which alert (message/type/duration) the auto-dismiss timer has expired
  // for. A new alert has a different key, so it starts un-closed without an
  // extra reset render.
  const alertKey = `${type}|${duration}|${message}`;
  const [closedKey, setClosedKey] = useState<string | null>(null);
  const closing = closedKey === alertKey;
  const Icon = ICON_MAP[type] || ICON_MAP.info;

  useEffect(() => {
    const timer = setTimeout(() => setClosedKey(alertKey), duration);
    return () => clearTimeout(timer);
  }, [alertKey, duration]);

  // Always calls the latest onClose without restarting the fade-out timer
  // when the parent passes a new callback identity.
  const onFadeOutDone = useEffectEvent(() => {
    onClose();
  });

  useEffect(() => {
    if (!closing) {
      return undefined;
    }

    const fadeOutTimer = setTimeout(() => {
      onFadeOutDone();
    }, 260);

    return () => clearTimeout(fadeOutTimer);
  }, [closing]);

  if (!message) return null;

  return (
    <div
      className={`alert alert-${type} alert--${theme} ${
        closing ? 'fade-out' : ''
      }`}
      role="alert"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="alert__accent" />
      <Icon className="alert__icon" aria-hidden="true" />
      <span className="alert__content">
        <strong>{title || TITLE_MAP[type] || TITLE_MAP.info}</strong>
        <span>{message}</span>
      </span>
      <button
        className="alert__close"
        onClick={() => setClosedKey(alertKey)}
        aria-label="Close notification"
        type="button"
      >
        <FaTimes />
      </button>
    </div>
  );
};

export default memo(Alert);
