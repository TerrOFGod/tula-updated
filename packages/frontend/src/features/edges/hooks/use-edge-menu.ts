import { useState, useRef, useEffect } from 'react';

export const useEdgeMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  const open = (event: React.MouseEvent) => {
    event.preventDefault();
    setPosition({ x: event.clientX, y: event.clientY });
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', handleClickOutside as any, { capture: true });
    return () => document.removeEventListener('pointerdown', handleClickOutside as any, { capture: true });
  }, [isOpen]);

  return { isOpen, position, menuRef, open, close };
};