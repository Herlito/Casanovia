import React, { useEffect, useState, useRef } from 'react';
import { Group, Text as KonvaText, Rect } from 'react-konva';
import { CanvasElement } from '../types';
import { getGradientProps } from './CanvasStage';
import { parseDateSafe } from '../../lib/dateUtils';

export const CanvasCountdown: React.FC<{
  el: CanvasElement;
  commonProps: any;
  theme?: any;
}> = React.memo(({ el, commonProps, theme }) => {
  const style = el?.style || {};
  const isDef = style?.isDefaultStyle && theme;
  const getCol = (defVal: any, propVal: any) => isDef ? defVal : propVal;
  const [timeLeft, setTimeLeft] = useState({
    days: 0, hours: 0, minutes: 0, seconds: 0, expired: false
  });
  const groupRef = useRef<any>(null);

  const targetDate = el?.content?.targetDate;
  const showSeconds = Boolean(el?.content?.showSeconds);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    const calculateTimeLeft = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const parsed = targetDate ? parseDateSafe(targetDate) : new Date();
        const difference = parsed.getTime() - Date.now();
        const next = difference > 0
          ? {
              days: Math.floor(difference / (1000 * 60 * 60 * 24)),
              hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
              minutes: Math.floor((difference / 1000 / 60) % 60),
              seconds: showSeconds ? Math.floor((difference / 1000) % 60) : 0,
              expired: false
            }
          : { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };

        if (next.expired && timer) {
          clearInterval(timer);
          timer = null;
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
      if (!document.hidden) calculateTimeLeft();
    };

    calculateTimeLeft();
    timer = setInterval(calculateTimeLeft, 1000);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }
    return () => {
      if (timer) clearInterval(timer);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [targetDate, showSeconds]);

  const gap = Math.max(0, style?.gap || 10);
  const titleGap = Math.max(0, style?.titleGap !== undefined ? style.titleGap : 8);
  const labelGap = Math.max(0, style?.labelGap !== undefined ? style.labelGap : 4);

  const numItems = showSeconds ? 4 : 3;
  const rawWidth = Math.max(20, el?.transform?.width || 120);
  const totalHeight = Math.max(20, el?.transform?.height || 90);

  const titlePosition = style?.titlePosition || 'top';
  const titleAlign = style?.titleAlign || 'center';
  const titleFontSize = style?.titleFontSize || 14;
  const titleHeight = titlePosition === 'hidden' ? 0 : Math.max(16, titleFontSize + titleGap);

  const itemWidth = Math.max(10, (rawWidth - (gap * (numItems - 1))) / numItems);
  const innerHeight = Math.max(10, totalHeight - titleHeight);

  const timeUnitsY = titlePosition === 'top' ? titleHeight : 0;
  const titleY = titlePosition === 'top' ? 0 : (titlePosition === 'bottom' ? innerHeight + titleGap : 0);

  const numberSize = style?.numberSize || 24;
  const labelSize = style?.labelSize || 10;
  const totalContentHeight = numberSize + labelGap + labelSize;
  const startContentY = Math.max(0, (innerHeight - totalContentHeight) / 2);
  const numberY = startContentY;
  const labelY = startContentY + numberSize + labelGap;

  return (
    <Group {...commonProps} ref={groupRef}>
      {/* Container Background */}
      {(style?.containerOpacity ?? 0) > 0 && (
        <Rect
          width={rawWidth}
          height={totalHeight}
          fill={getCol(theme?.palette?.background, style?.containerBackgroundColor || '#ffffff')}
          opacity={style?.containerOpacity ?? 0}
          cornerRadius={8}
          perfectDrawEnabled={false}
        />
      )}

      {/* Title */}
      {titlePosition !== 'hidden' && (
        <KonvaText
          text={el?.content?.title || 'Faltan'}
          width={rawWidth}
          align={titleAlign}
          fontSize={titleFontSize}
          fontFamily={style?.labelFont || 'Arial'}
          fill={style?.isDefaultStyle ? getCol(theme?.palette?.primary, style?.titleColor || '#000') : (style?.titleColor || '#000')}
          y={titleY}
          perfectDrawEnabled={false}
        />
      )}

      {timeLeft.expired ? (
        <KonvaText
          text={el?.content?.expiredMessage || '¡El gran día ha llegado!'}
          width={rawWidth}
          align="center"
          fontSize={numberSize}
          fontFamily={style?.numberFont || 'Arial'}
          fill={style?.isDefaultStyle ? getCol(theme?.palette?.primary, style?.numberColor || '#000') : (style?.numberColor || '#000')}
          y={timeUnitsY + (innerHeight - numberSize) / 2}
          perfectDrawEnabled={false}
        />
      ) : (
        [
          { value: timeLeft.days, label: el?.content?.labels?.days || 'días' },
          { value: timeLeft.hours, label: el?.content?.labels?.hours || 'hrs' },
          { value: timeLeft.minutes, label: el?.content?.labels?.minutes || 'min' },
          ...(showSeconds ? [{ value: timeLeft.seconds, label: el?.content?.labels?.seconds || 'seg' }] : [])
        ].map((item, index) => {
          const xPos = index * (itemWidth + gap);
          return (
            <Group key={index} x={xPos} y={timeUnitsY}>
              {style?.variant === 'cards' && (
                <Rect
                  width={itemWidth}
                  height={innerHeight}
                  fill={!style?.gradientEnabled ? getCol(theme?.palette?.background, style?.backgroundColor || '#fff') : undefined}
                  {...getGradientProps(style, itemWidth, innerHeight)}
                  stroke={style?.borderColor || '#ccc'}
                  cornerRadius={Math.max(0, Math.min(style?.borderRadius ?? 12, itemWidth / 2, innerHeight / 2))}
                  perfectDrawEnabled={false}
                />
              )}
              {style?.variant === 'circles' && (
                <Rect
                  width={itemWidth}
                  height={innerHeight}
                  fill={!style?.gradientEnabled ? getCol(theme?.palette?.background, style?.backgroundColor || '#fff') : undefined}
                  {...getGradientProps(style, itemWidth, innerHeight)}
                  stroke={style?.borderColor || '#ccc'}
                  cornerRadius={Math.max(0, Math.min(itemWidth, innerHeight) / 2)}
                  perfectDrawEnabled={false}
                />
              )}
              <KonvaText
                text={String(item.value).padStart(2, '0')}
                width={itemWidth}
                align="center"
                fontSize={numberSize}
                fontFamily={style?.numberFont || 'Arial'}
                fill={style?.isDefaultStyle ? getCol(theme?.palette?.primary, style?.numberColor || '#000') : (style?.numberColor || '#000')}
                y={numberY}
                perfectDrawEnabled={false}
              />
              <KonvaText
                text={item.label}
                width={itemWidth}
                align="center"
                fontSize={labelSize}
                fontFamily={style?.labelFont || 'Arial'}
                fill={style?.isDefaultStyle ? getCol(theme?.palette?.text, style?.labelColor || '#666') : (style?.labelColor || '#666')}
                y={labelY}
                perfectDrawEnabled={false}
              />
            </Group>
          );
        })
      )}
    </Group>
  );
});
