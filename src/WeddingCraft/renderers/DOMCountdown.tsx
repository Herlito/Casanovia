import React, { useState, useEffect } from 'react';
import { CanvasElement } from '../types';
import { parseDateSafe } from '../../lib/dateUtils';

interface DOMCountdownProps {
  element: CanvasElement;
  eventData?: {
    eventDate?: string;
  };
}

export const DOMCountdown: React.FC<DOMCountdownProps> = ({ element, eventData }) => {
  const style = element?.style || {};
  const content = element?.content || {};

  const targetDate = content.targetDate || eventData?.eventDate || new Date().toISOString();
  
  // Title & typography
  const title = content.title ?? 'Faltan';
  const titleColor = style.titleColor || style.color || '#2D3748';
  const labelFont = style.labelFont || style.fontFamily || 'sans-serif';
  const numberFont = style.numberFont || style.fontFamily || 'sans-serif';
  
  // Component colors
  const numberColor = style.numberColor || '#2D3748';
  const labelColor = style.labelColor || '#666666';
  const cardBgColor = style.backgroundColor || '#FFFFFF';
  const borderColor = style.borderColor || '#E2E8F0';
  const containerBgColor = style.containerBackgroundColor || 'transparent';
  const containerOpacity = style.containerOpacity ?? 0;
  
  // Dimensions & variant
  const variant = style.variant || 'cards'; // 'cards' | 'circles' | 'minimal'
  const numberSize = style.numberSize || 24;
  const labelSize = style.labelSize || 10;
  const cornerRadius = style.borderRadius !== undefined ? style.borderRadius : 12;
  const showSeconds = Boolean(content.showSeconds);

  const titlePosition = style.titlePosition || 'top';
  const titleAlign = style.titleAlign || 'center';
  const titleFontSize = style.titleFontSize || 14;

  // Dimensions & layout matching CanvasCountdown.tsx exactly
  const gap = Math.max(0, style.gap !== undefined ? style.gap : 10);
  const titleGap = Math.max(0, style.titleGap !== undefined ? style.titleGap : 8);
  const labelGap = Math.max(0, style.labelGap !== undefined ? style.labelGap : 4);

  const titleHeight = titlePosition === 'hidden' ? 0 : Math.max(16, titleFontSize + titleGap);
  const numItems = showSeconds ? 4 : 3;
  const rawWidth = Math.max(20, element?.transform?.width || 120);
  const rawHeight = Math.max(20, element?.transform?.height || 90);
  const itemWidth = Math.max(10, (rawWidth - (gap * (numItems - 1))) / numItems);
  const innerHeight = Math.max(10, rawHeight - titleHeight);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    const updateCountdown = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const target = parseDateSafe(targetDate);
        const now = new Date();
        const diff = target.getTime() - now.getTime();

        const next = diff <= 0
          ? { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
          : {
              days: Math.floor(diff / (1000 * 60 * 60 * 24)),
              hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
              minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
              seconds: showSeconds ? Math.floor((diff % (1000 * 60)) / 1000) : 0,
              expired: false
            };

        if (next.expired && interval) {
          clearInterval(interval);
          interval = null;
        }

        setTimeLeft((prev) => {
          if (
            prev.expired === next.expired &&
            prev.days === next.days &&
            prev.hours === next.hours &&
            prev.minutes === next.minutes &&
            (!showSeconds || prev.seconds === next.seconds)
          ) {
            return prev;
          }
          return next;
        });
      } catch {
        setTimeLeft((prev) => (prev.expired ? { days: 0, hours: 0, minutes: 0, seconds: 0, expired: false } : prev));
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) updateCountdown();
    };

    updateCountdown();
    interval = setInterval(updateCountdown, 1000);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }
    return () => {
      if (interval) clearInterval(interval);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [targetDate, showSeconds]);

  const labels = content.labels || {};
  const timeUnits = [
    { value: timeLeft.days, label: labels.days || 'días' },
    { value: timeLeft.hours, label: labels.hours || 'hrs' },
    { value: timeLeft.minutes, label: labels.minutes || 'min' },
    ...(showSeconds ? [{ value: timeLeft.seconds, label: labels.seconds || 'seg' }] : [])
  ];

  const renderTitle = titlePosition !== 'hidden' && (
    <div
      style={{
        width: '100%',
        minHeight: `${titleFontSize}px`,
        fontFamily: labelFont,
        fontSize: `${titleFontSize}px`,
        fontWeight: 'bold',
        color: titleColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: titleAlign === 'left' ? 'flex-start' : titleAlign === 'right' ? 'flex-end' : 'center',
        textAlign: titleAlign as any,
        letterSpacing: '0.5px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        marginBottom: titlePosition === 'top' ? `${titleGap}px` : '0px',
        marginTop: titlePosition === 'bottom' ? `${titleGap}px` : '0px'
      }}
    >
      {title}
    </div>
  );

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* Container Background */}
      {containerOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: containerBgColor,
            opacity: containerOpacity,
            borderRadius: '8px',
            pointerEvents: 'none'
          }}
        />
      )}

      {/* Content wrapper */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {titlePosition === 'top' && renderTitle}

        {timeLeft.expired ? (
          <div
            style={{
              width: '100%',
              height: `${innerHeight}px`,
              fontFamily: numberFont,
              fontSize: `${numberSize}px`,
              fontWeight: 'bold',
              color: numberColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center'
            }}
          >
            {content.expiredMessage || '¡El gran día ha llegado!'}
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              gap: `${gap}px`,
              alignItems: 'center',
              justifyContent: 'center',
              width: `${rawWidth}px`,
              height: `${innerHeight}px`
            }}
          >
            {timeUnits.map((unit, index) => {
              const isCircle = variant === 'circles';
              const isCard = variant === 'cards' || !variant;
              const isMinimal = variant === 'minimal';

              const cardRadius = isCircle
                ? `${Math.max(0, Math.min(itemWidth, innerHeight) / 2)}px`
                : isCard
                  ? `${Math.max(0, Math.min(cornerRadius, itemWidth / 2, innerHeight / 2))}px`
                  : '0px';

              return (
                <div
                  key={index}
                  style={{
                    width: `${itemWidth}px`,
                    height: `${innerHeight}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isMinimal ? 'transparent' : cardBgColor,
                    border: !isMinimal && borderColor ? `1px solid ${borderColor}` : 'none',
                    borderRadius: cardRadius,
                    boxSizing: 'border-box',
                    flexShrink: 0
                  }}
                >
                  <div
                    style={{
                      fontFamily: numberFont,
                      fontSize: `${numberSize}px`,
                      fontWeight: 'bold',
                      color: numberColor,
                      lineHeight: 1,
                      textAlign: 'center'
                    }}
                  >
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div
                    style={{
                      fontFamily: labelFont,
                      fontSize: `${labelSize}px`,
                      color: labelColor,
                      lineHeight: 1,
                      textAlign: 'center',
                      marginTop: `${labelGap}px`
                    }}
                  >
                    {unit.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {titlePosition === 'bottom' && renderTitle}
      </div>
    </div>
  );
};

