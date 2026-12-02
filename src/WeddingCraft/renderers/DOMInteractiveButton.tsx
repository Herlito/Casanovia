import React from 'react';
import { CanvasElement } from '../types';
import { ExternalLink, Check, UserCheck } from 'lucide-react';

interface DOMInteractiveButtonProps {
  element: CanvasElement;
  onClick?: () => void;
  isCopied?: boolean;
}

export const DOMInteractiveButton: React.FC<DOMInteractiveButtonProps> = ({
  element,
  onClick,
  isCopied = false
}) => {
  const style = element?.style || {};
  const content = element.content || {};

  const isOutline = style.variant === 'outline';
  const defaultBg = '#2D3748';
  const defaultTextCol = '#FFFFFF';

  const bgColor = isOutline ? 'transparent' : (style.backgroundColor || defaultBg);
  const textColor = isOutline ? (style.backgroundColor || defaultBg) : (style.color || defaultTextCol);
  const fontFamily = style.fontFamily ? `'${style.fontFamily}', sans-serif` : 'Montserrat, sans-serif';
  const fontSize = style.fontSize || 14;
  const fontWeight = style.fontWeight || 'bold';
  const fontStyle = style.fontStyle || 'normal';
  const cornerRadius = style.borderRadius !== undefined ? style.borderRadius : 20;
  const borderWidth = style.borderWidth !== undefined ? style.borderWidth : (isOutline ? 2 : 0);
  const borderColor = style.borderColor || (isOutline ? (style.backgroundColor || defaultBg) : 'transparent');
  const paddingX = style.paddingX || 20;
  const paddingY = style.paddingY || 10;
  const align = style.align || 'center';
  const opacity = style.opacity !== undefined ? style.opacity : 1;
  const isInteractive = content.interactive !== false;

  const buttonText = content.text || 'CONFIRMAR ASISTENCIA';
  const actionType = content.actionType;
  const isRsvp = actionType === 'rsvp' || content.linkUrl === '#rsvp-section' || buttonText.toLowerCase().includes('confirmar');

  const justifyContent = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';

  return (
    <button
      type="button"
      onClick={isInteractive ? onClick : undefined}
      disabled={!isInteractive}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: bgColor,
        color: textColor,
        fontFamily,
        fontSize: `${fontSize}px`,
        fontWeight,
        fontStyle,
        borderRadius: `${cornerRadius}px`,
        padding: `${paddingY}px ${paddingX}px`,
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        cursor: isInteractive ? 'pointer' : 'default',
        opacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent,
        gap: '8px',
        transition: 'all 0.2s ease',
        boxShadow: style.shadow?.enabled
          ? `${style.shadow.offsetX || 0}px ${style.shadow.offsetY || 2}px ${style.shadow.blur || 4}px ${style.shadow.color || 'rgba(0,0,0,0.2)'}`
          : undefined
      }}
      onMouseEnter={(e) => {
        if (isInteractive) {
          e.currentTarget.style.transform = 'scale(1.02)';
        }
      }}
      onMouseLeave={(e) => {
        if (isInteractive) {
          e.currentTarget.style.transform = 'scale(1)';
        }
      }}
    >
      {isCopied ? (
        <>
          <Check size={16} />
          <span>¡Copiado!</span>
        </>
      ) : (
        <>
          {actionType === 'open-url' && <ExternalLink size={16} />}
          {isRsvp && <UserCheck size={16} />}
          <span>{buttonText}</span>
        </>
      )}
    </button>
  );
};
