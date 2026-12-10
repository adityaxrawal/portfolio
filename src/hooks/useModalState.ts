import { useCallback, useEffect, useRef, useState } from 'react';

const BODY_STYLE_DEFAULTS = { overflow: '', paddingRight: '' };

export const useModalState = (open: boolean, onClose: () => void) => {
  const [currentStep, setCurrentStep] = useState('options');
  // Each time the modal closes, go back to the first step so it reopens fresh.
  // Done while rendering (React's "adjust state when a prop changes" pattern)
  // instead of in an effect, which would paint the stale step first.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) setCurrentStep('options');
  }
  const bodyStylesRef = useRef(BODY_STYLE_DEFAULTS);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onCloseRef.current();
    }
  }, []);

  useEffect(() => {
    if (open) {
      bodyStylesRef.current = {
        overflow: document.body.style.overflow,
        paddingRight: document.body.style.paddingRight,
      };

      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;

      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;

      document.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = bodyStylesRef.current.overflow;
        document.body.style.paddingRight = bodyStylesRef.current.paddingRight;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
    return undefined;
  }, [open, handleKeyDown]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onCloseRef.current();
    }
  }, []);

  return {
    currentStep,
    setCurrentStep,
    handleBackdropClick,
  };
};
