import { useEffect, useRef } from 'react';

export function useAutoResizeTextArea() {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textArea = textAreaRef.current;
    if (!textArea) return;

    const ONE_LINE = 40;     // ~1 line in px
    const THREE_LINE_MAX = 96; // ~3 lines in px (6rem)
    const adjustHeight = () => {
      textArea.style.height = 'auto';
      const h = Math.max(textArea.scrollHeight, ONE_LINE);
      textArea.style.height = `${Math.min(h, THREE_LINE_MAX)}px`;
    };

    textArea.addEventListener('input', adjustHeight);
    adjustHeight();

    return () => {
      textArea.removeEventListener('input', adjustHeight);
    };
  }, []);

  return textAreaRef;
}