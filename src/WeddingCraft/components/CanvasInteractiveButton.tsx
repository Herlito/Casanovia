import React, { useRef } from 'react';
import { Group, Rect, Text as KonvaText } from 'react-konva';
import { CanvasElement } from '../types';
import { getGradientProps } from './CanvasStage';

export const CanvasInteractiveButton: React.FC<{
  el: CanvasElement;
  commonProps: any;
  theme?: any;
}> = React.memo(({ el, commonProps, theme }) => {
  const style = el?.style || {};
  const content = el?.content || {};
  const transform = el?.transform || { width: 220, height: 48 };

  const isDef = style.isDefaultStyle && theme;
  const getCol = (defVal: any, propVal: any) => isDef ? defVal : propVal;
  const groupRef = useRef<any>(null);

  const isOutline = style.variant === 'outline';
  const w = Math.max(10, typeof transform.width === 'number' && !isNaN(transform.width) ? transform.width : 220);
  const h = Math.max(10, typeof transform.height === 'number' && !isNaN(transform.height) ? transform.height : 48);
  const cornerRadius = Math.max(0, Math.min(style.borderRadius !== undefined ? style.borderRadius : 20, w / 2, h / 2));

  const defaultBg = '#2D3748';
  const defaultTextCol = '#FFFFFF';
  const bgColor = isOutline ? 'transparent' : (!style.gradientEnabled ? getCol(theme?.palette?.primary, style.backgroundColor || defaultBg) : undefined);
  const strokeColor = style.borderColor || getCol(theme?.palette?.primary, style.backgroundColor || defaultBg);
  const strokeWidth = style.borderWidth !== undefined ? style.borderWidth : (isOutline ? 2 : 0);
  const textColor = isOutline ? getCol(theme?.palette?.primary, style.backgroundColor || defaultBg) : getCol(theme?.palette?.background, style.color || defaultTextCol);

  const fontWeight = style.fontWeight || 'bold';
  const fontStyle = style.fontStyle === 'italic' ? 'italic' : 'normal';
  const konvaFontStyle = `${fontWeight} ${fontStyle}`.trim();
  const align = style.align || 'center';
  const buttonText = content.text || 'CONFIRMAR ASISTENCIA';

  return (
    <Group {...commonProps} ref={groupRef} opacity={style.opacity ?? 1}>
      <Rect
        width={w}
        height={h}
        fill={bgColor}
        {...(isOutline ? {} : getGradientProps(style, w, h))}
        stroke={strokeWidth > 0 ? strokeColor : undefined}
        strokeWidth={strokeWidth}
        cornerRadius={cornerRadius}
        perfectDrawEnabled={false}
      />
      <KonvaText
        text={buttonText}
        width={w}
        height={h}
        align={align}
        verticalAlign="middle"
        fontSize={style.fontSize || 14}
        fontFamily={style.fontFamily || 'Montserrat'}
        fontStyle={konvaFontStyle}
        fill={textColor}
        padding={8}
        perfectDrawEnabled={false}
      />
    </Group>
  );
});
