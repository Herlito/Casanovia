import React, { useRef, useState, useEffect } from 'react';
import { CanvasElement } from '../types';
import { formatSpanishDateLong } from '../../lib/dateUtils';
import { normalizeImageUrl, normalizeExternalMapsUrl, resolveReceptionMapsUrl, isReceptionLocationElement } from '../lib/canvasElementUtils';
import { getSeparateAnimationStyles } from '../lib/animationEngine';
import { DOMEventCard } from './DOMEventCard';
import { DOMCountdown } from './DOMCountdown';
import { DOMDressCode } from './DOMDressCode';
import { DOMInteractiveButton } from './DOMInteractiveButton';
import { DOMWishesWall } from './DOMWishesWall';
import { DOMCoupleContacts } from './DOMCoupleContacts';
import { DOMAudioPlayer } from './DOMAudioPlayer';
import { DOMFallingPetals } from './DOMFallingPetals';
import { clampFallingPetalsTransform } from '../lib/fallingPetalsEngine';

interface DOMElementRendererProps {
  element: CanvasElement;
  eventData?: {
    coupleNames: [string, string];
    eventDate: string;
    venueName?: string;
    romanticQuote?: string;
    receptionVenue?: any;
    ceremonyVenue?: any;
  };
  onButtonClick?: (el: CanvasElement) => void;
  isCopied?: boolean;
  isPublishedDocument?: boolean; // Flag to indicate if this is a published (baked) document
  forceReceptionLocationAction?: boolean;
  canvasWidth?: number;
  canvasHeight?: number;
}

export const DOMElementRenderer: React.FC<DOMElementRendererProps> = ({
  element,
  eventData,
  onButtonClick,
  isCopied = false,
  isPublishedDocument = false,
  forceReceptionLocationAction = false,
  canvasWidth = 800,
  canvasHeight = 1200
}) => {
  const rawTransform = (element.transform && typeof element.transform === 'object') ? element.transform : { x: 0, y: 0, width: 100, height: 40, rotation: 0, scaleX: 1, scaleY: 1 };
  const style = (element.style && typeof element.style === 'object') ? element.style : {};
  const content = (element.content && typeof element.content === 'object') ? element.content : {};
  const type = element.type;

  const transform = type === 'falling-petals'
    ? clampFallingPetalsTransform(rawTransform as any, canvasWidth, canvasHeight)
    : rawTransform;

  const x = transform.x || 0;
  const y = transform.y || 0;
  const width = transform.width || 100;
  const height = transform.height || 40;
  const rotation = type === 'falling-petals' ? 0 : (transform.rotation || 0);

  // Animaciones configuradas en el elemento
  const entrance = element.animation?.entrance;
  const permanent = element.animation?.permanent;
  
  const entranceType = entrance?.type;
  const entranceTrigger = entrance?.trigger || 'onScroll';
  const repeatOnScroll = Boolean(entrance?.repeatOnScroll);

  const elementRef = useRef<HTMLDivElement | null>(null);
  
  // Estado de disparo de la animación
  const [isTriggered, setIsTriggered] = useState<boolean>(() => {
    // Si no hay animación de entrada o el tipo es none o el trigger es onLoad, o si es documento publicado o está dentro del lienzo, disparar de inmediato
    if (!entranceType || entranceType === 'none' || entranceTrigger === 'onLoad' || isPublishedDocument || y < 1500) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (!entranceType || entranceType === 'none' || entranceTrigger === 'onLoad') {
      setIsTriggered(true);
      return;
    }

    // Failsafe: ensure element never stays hidden at opacity 0 if observer takes too long
    const failsafeTimer = setTimeout(() => {
      setIsTriggered(true);
    }, 300);

    if (entranceTrigger === 'onScroll' && typeof window !== 'undefined') {
      const node = elementRef.current;
      if (!node) {
        setIsTriggered(true);
        return;
      }

      // Comprobar posición inmediata en viewport
      const checkIsInViewport = () => {
        if (!elementRef.current) return false;
        const rect = elementRef.current.getBoundingClientRect();
        const vHeight = window.innerHeight || document.documentElement.clientHeight;
        return rect.top <= vHeight + 150 && rect.bottom >= -150;
      };

      if (checkIsInViewport()) {
        setIsTriggered(true);
        if (!repeatOnScroll) return;
      }

      let observer: IntersectionObserver | null = null;

      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setIsTriggered(true);
                if (!repeatOnScroll && observer) {
                  observer.unobserve(entry.target);
                }
              } else if (repeatOnScroll) {
                setIsTriggered(false);
              }
            });
          },
          {
            threshold: 0.01,
            rootMargin: '100px 0px 100px 0px'
          }
        );

        observer.observe(node);
      }

      // Listener pasivo de scroll como respaldo garantizado
      const handleScrollFallback = () => {
        if (checkIsInViewport()) {
          setIsTriggered(true);
          if (!repeatOnScroll) {
            window.removeEventListener('scroll', handleScrollFallback);
          }
        }
      };

      window.addEventListener('scroll', handleScrollFallback, { passive: true });

      return () => {
        clearTimeout(failsafeTimer);
        if (observer) observer.disconnect();
        window.removeEventListener('scroll', handleScrollFallback);
      };
    }

    return () => {
      clearTimeout(failsafeTimer);
    };
  }, [entranceType, entranceTrigger, repeatOnScroll]);

  const isLocationTrigger = Boolean(forceReceptionLocationAction || isReceptionLocationElement(element));
  const rawFallbackLocationUrl =
    content.linkUrl && !String(content.linkUrl).startsWith('#') ? content.linkUrl : '';
  const resolvedLocationUrl = isLocationTrigger
    ? resolveReceptionMapsUrl(eventData?.receptionVenue, rawFallbackLocationUrl)
    : '';

  const handleElementClick = (e?: React.MouseEvent) => {
    if (entranceTrigger === 'onClick') {
      setIsTriggered(true);
    }
    if (type !== 'interactive-button' && isLocationTrigger && resolvedLocationUrl) {
      e?.stopPropagation();
      const syntheticButtonEl: CanvasElement = {
        ...element,
        content: {
          ...content,
          actionType: 'open-url',
          locationSource: 'receptionVenue',
          linkUrl: resolvedLocationUrl
        }
      };
      if (onButtonClick) {
        onButtonClick(syntheticButtonEl);
      } else {
        const opened = window.open(resolvedLocationUrl, '_blank', 'noopener,noreferrer');
        if (!opened) {
          window.location.assign(resolvedLocationUrl);
        }
      }
    }
  };

  const { entranceStyle, permanentStyle } = getSeparateAnimationStyles({
    entrance,
    permanent,
    isTriggered,
    isPublishedDocument
  });

  const wrapperStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`,
    transform: rotation ? `rotate(${rotation}deg)` : undefined,
    transformOrigin: 'top left',
    zIndex: element.zIndex || 1,
    opacity: (typeof style.opacity === 'number' && !isNaN(style.opacity)) ? style.opacity : 1,
    boxSizing: 'border-box',
    overflow: type === 'falling-petals' ? 'hidden' : undefined,
    clipPath: type === 'falling-petals' ? 'inset(0px)' : undefined,
    WebkitClipPath: type === 'falling-petals' ? 'inset(0px)' : undefined,
    cursor: isLocationTrigger && resolvedLocationUrl ? 'pointer' : undefined,
    pointerEvents: type === 'falling-petals'
      ? 'none'
      : (type === 'interactive-button' || (isLocationTrigger && Boolean(resolvedLocationUrl)) || entranceTrigger === 'onClick' ? 'auto' : 'none')
  };

  // Renderizador del contenido interno según el tipo de elemento
  const renderContent = () => {
    // TEXT ELEMENT
    if (type === 'text') {
      let transformedText = content.text || '';

      // Only apply dynamic data bindings if this is NOT a published document
      if (!isPublishedDocument && !content.isCustomText && element.dataBinding && eventData) {
        if (element.dataBinding.field === 'coupleNames' && eventData.coupleNames && eventData.coupleNames.length >= 2) {
          transformedText = element.dataBinding.format
            ? element.dataBinding.format.replace('{{0}}', eventData.coupleNames[0]).replace('{{1}}', eventData.coupleNames[1])
            : `${eventData.coupleNames[0]} & ${eventData.coupleNames[1]}`;
        } else if (element.dataBinding.field === 'eventDate' && eventData.eventDate) {
          transformedText = formatSpanishDateLong(eventData.eventDate);
        } else if (element.dataBinding.field === 'venueName' && eventData.venueName) {
          transformedText = eventData.venueName;
        } else if (element.dataBinding.field === 'romanticQuote' && eventData.romanticQuote) {
          transformedText = `"${eventData.romanticQuote}"`;
        }
      }

      // Auto-substitute ONLY literal placeholder "Lugar" if configured venue exists and not published
      if (!isPublishedDocument && !content.isCustomText) {
        const liveReceptionVenue = eventData?.receptionVenue?.name?.trim() || (eventData?.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar' ? eventData.venueName.trim() : '');
        if (transformedText.trim().toLowerCase() === 'lugar' && liveReceptionVenue) {
          transformedText = liveReceptionVenue;
        }
      }

      if (style.textTransform === 'uppercase') transformedText = transformedText.toUpperCase();
      else if (style.textTransform === 'lowercase') transformedText = transformedText.toLowerCase();
      else if (style.textTransform === 'capitalize') transformedText = transformedText.replace(/\b\w/g, (l: string) => l.toUpperCase());

      const textShadow = style.shadow?.enabled
        ? `${style.shadow.offsetX || 0}px ${style.shadow.offsetY || 0}px ${style.shadow.blur || 0}px ${style.shadow.color || 'rgba(0,0,0,0.3)'}`
        : undefined;

      const isGradient = style.gradientEnabled;
      const gradientColors = style.gradientColors || ['#ff0000', '#0000ff'];
      const textBackground = isGradient
        ? (style.gradientType === 'radial'
          ? `radial-gradient(circle, ${gradientColors.join(', ')})`
          : `linear-gradient(135deg, ${gradientColors.join(', ')})`)
        : undefined;

      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            fontFamily: style.fontFamily ? `'${style.fontFamily}', sans-serif` : 'serif',
            fontSize: `${style.fontSize || 16}px`,
            fontWeight: style.fontWeight || 'normal',
            fontStyle: style.fontStyle || 'normal',
            color: isGradient ? undefined : (style.fill || style.color || '#000000'),
            background: textBackground,
            WebkitBackgroundClip: isGradient ? 'text' : undefined,
            WebkitTextFillColor: isGradient ? 'transparent' : undefined,
            textAlign: (style.align as any) || 'center',
            letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
            lineHeight: style.lineHeight || 1.25,
            textTransform: (style.textTransform as any) || 'none',
            textShadow,
            display: 'block',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            overflow: 'visible'
          }}
        >
          {transformedText}
        </div>
      );
    }

    // IMAGE ELEMENT
    if (type === 'image') {
      const rawSrc = content.src || content.url || '';
      const imageSrc = normalizeImageUrl(rawSrc);
      const objectFit = (style.objectFit || 'cover') as React.CSSProperties['objectFit'];
      const borderRadius = style.borderRadius !== undefined ? `${style.borderRadius}px` : '0px';

      return (
        <img
          src={imageSrc}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit,
            borderRadius,
            filter: style.filters ? `
              brightness(${style.filters.brightness || 100}%)
              contrast(${style.filters.contrast || 100}%)
              saturate(${style.filters.saturate || 100}%)
              grayscale(${style.filters.grayscale || 0}%)
              blur(${style.filters.blur || 0}px)
              sepia(${style.filters.sepia || 0}%)
            ` : undefined
          }}
          loading="lazy"
        />
      );
    }

    // IMAGE FRAME ELEMENT (Arch, Circle, Oval, Heart, Rectangle)
    if (type === 'image-frame') {
      const shapeVariant = content.shapeVariant || 'rectangle';
      const cornerRadius = style.cornerRadius !== undefined ? style.cornerRadius : 24;
      const stroke = style.stroke || '#CBD5E1';
      const strokeWidth = style.strokeWidth !== undefined ? style.strokeWidth : 1;
      const rawSrc = content.imageSrc || content.src || '';
      const imageSrc = normalizeImageUrl(rawSrc);
      const objectFit = (style.objectFit || 'cover') as React.CSSProperties['objectFit'];

      let clipStyle: React.CSSProperties = {};
      if (shapeVariant === 'circle' || shapeVariant === 'oval') {
        clipStyle = { borderRadius: '50%' };
      } else if (shapeVariant === 'arch') {
        clipStyle = { borderRadius: `${width / 2}px ${width / 2}px 0 0` };
      } else if (shapeVariant === 'heart') {
        clipStyle = { clipPath: 'polygon(50% 15%, 80% 0%, 100% 20%, 100% 50%, 50% 100%, 0% 50%, 0% 20%, 20% 0%)' };
      } else {
        clipStyle = { borderRadius: `${cornerRadius}px` };
      }

      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            ...clipStyle,
            border: strokeWidth > 0 ? `${strokeWidth}px solid ${stroke}` : undefined,
            overflow: 'hidden',
            backgroundColor: style.fill || '#F1F5F9'
          }}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit,
                display: 'block'
              }}
              loading="lazy"
            />
          ) : (
            <div style={{ width: '100%', height: '100%', backgroundColor: style.fill || '#F1F5F9' }} />
          )}
        </div>
      );
    }

    // SVG SHAPE ELEMENT (Line, Rectangle, Circle, Oval, etc.)
    if (type === 'svg-shape') {
      const rawContent = content.svg || content.content;
      const hasRawSvg = typeof rawContent === 'string' && rawContent.trim().startsWith('<svg');
      const variant = style.variant || 'rectangle';
      const isLine = variant === 'line';
      const isCircle = variant === 'circle';
      const isOval = variant === 'oval' || variant === 'ovalo';
      const isTriangle = variant === 'triangle';
      const isPentagon = variant === 'pentagon';

      const rawFill = style.fill || style.backgroundColor;
      let fill = isLine ? 'transparent' : (rawFill && rawFill !== 'transparent' ? rawFill : '#CBD5E1');
      if (isLine) fill = 'transparent';

      let strokeWidth = typeof style.strokeWidth === 'number' ? style.strokeWidth : 0;
      let stroke = style.stroke;

      if (isLine) {
        if (style.strokeWidth === undefined || style.strokeWidth <= 0) strokeWidth = 2;
        if (!stroke || stroke === 'transparent') {
          stroke = (rawFill && rawFill !== 'transparent') ? rawFill : (style.color || '#2D3748');
        }
      } else if (isCircle || isOval) {
        if (style.strokeWidth === undefined && style.stroke === undefined) {
          strokeWidth = 2;
          stroke = '#2D3748';
        }
      } else {
        if (stroke && stroke !== 'transparent' && style.strokeWidth === undefined) {
          strokeWidth = 1;
        }
      }

      if (stroke === 'transparent') {
        strokeWidth = 0;
      }

      // Line Element
      if (isLine) {
        const isVertical = style.orientation === 'vertical';
        const strokeColor = stroke || '#2D3748';
        const strokeW = strokeWidth > 0 ? strokeWidth : 2;
        const strokeDash = style.lineStyle === 'dashed'
          ? `${Math.max(6, strokeW * 3)} ${Math.max(4, strokeW * 2)}`
          : style.lineStyle === 'dotted'
            ? `2 ${Math.max(4, strokeW * 2)}`
            : undefined;
        const lineCap = (style.lineCap as any) || 'round';

        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'visible'
            }}
          >
            <svg
              width="100%"
              height="100%"
              style={{ overflow: 'visible', display: 'block' }}
            >
              <line
                x1={isVertical ? width / 2 : 0}
                y1={isVertical ? 0 : height / 2}
                x2={isVertical ? width / 2 : width}
                y2={isVertical ? height : height / 2}
                stroke={strokeColor}
                strokeWidth={strokeW}
                strokeDasharray={strokeDash}
                strokeLinecap={lineCap}
              />
            </svg>
          </div>
        );
      }

      // Custom Raw SVG String
      if (hasRawSvg) {
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'visible'
            }}
            dangerouslySetInnerHTML={{ __html: rawContent }}
          />
        );
      }

      // Gradient background support
      const isGradient = style.gradientEnabled && !isLine;
      const gradientColors = style.gradientColors || ['#ff0000', '#0000ff'];
      const gradientBackground = isGradient
        ? (style.gradientType === 'radial'
          ? `radial-gradient(circle, ${gradientColors.join(', ')})`
          : `linear-gradient(${(style as any).gradientAngle || 135}deg, ${gradientColors.join(', ')})`)
        : undefined;

      // Circle / Oval Element
      if (isCircle || isOval) {
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: isGradient ? undefined : (fill !== 'transparent' ? fill : undefined),
              backgroundImage: gradientBackground,
              border: strokeWidth > 0 && stroke && stroke !== 'transparent' ? `${strokeWidth}px solid ${stroke}` : undefined,
              borderRadius: '50%',
              boxSizing: 'border-box'
            }}
          />
        );
      }

      // Triangle Element
      if (isTriangle) {
        return (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polygon
                points="50,0 100,100 0,100"
                fill={fill !== 'transparent' ? fill : 'transparent'}
                stroke={stroke && stroke !== 'transparent' ? stroke : 'transparent'}
                strokeWidth={strokeWidth}
              />
            </svg>
          </div>
        );
      }

      // Pentagon Element
      if (isPentagon) {
        return (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polygon
                points="50,0 100,38 81,100 19,100 0,38"
                fill={fill !== 'transparent' ? fill : 'transparent'}
                stroke={stroke && stroke !== 'transparent' ? stroke : 'transparent'}
                strokeWidth={strokeWidth}
              />
            </svg>
          </div>
        );
      }

      // Rectangle Element (Default)
      const cornerRadius = style.borderRadius !== undefined ? `${style.borderRadius}px` : '0px';
      const borderStyle = style.lineStyle === 'dashed' ? 'dashed' : style.lineStyle === 'dotted' ? 'dotted' : 'solid';

      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: isGradient ? undefined : (fill !== 'transparent' ? fill : undefined),
            backgroundImage: gradientBackground,
            border: strokeWidth > 0 && stroke && stroke !== 'transparent' ? `${strokeWidth}px ${borderStyle} ${stroke}` : undefined,
            borderRadius: cornerRadius,
            boxSizing: 'border-box'
          }}
        />
      );
    }

    // COUNTDOWN WIDGET
    if (type === 'countdown-widget') {
      return <DOMCountdown element={element} eventData={eventData} />;
    }

    // EVENT CARD (Ceremony/Reception)
    if (type === 'event-ceremony-card' || type === 'event-reception-card') {
      return <DOMEventCard element={element} />;
    }

    // DRESS CODE CARD
    if (type === 'dress-code-card') {
      return <DOMDressCode element={element} />;
    }

    // INTERACTIVE BUTTON
    if (type === 'interactive-button') {
      const resolvedUrl = isLocationTrigger
        ? resolvedLocationUrl
        : (content.actionType === 'open-url' ? normalizeExternalMapsUrl(content.linkUrl) : content.linkUrl);

      const effectiveElement: CanvasElement = isLocationTrigger
        ? {
            ...element,
            content: {
              ...content,
              actionType: resolvedUrl ? 'open-url' : 'scroll-to-section',
              locationSource: 'receptionVenue',
              linkUrl: resolvedUrl || '#event-details-section'
            }
          }
        : (content.actionType === 'open-url' && resolvedUrl && resolvedUrl !== content.linkUrl)
          ? {
              ...element,
              content: {
                ...content,
                linkUrl: resolvedUrl
              }
            }
          : element;

      const handleBtnClick = () => {
        if (onButtonClick) {
          onButtonClick(effectiveElement);
        } else if (effectiveElement.content?.linkUrl && !effectiveElement.content.linkUrl.startsWith('#')) {
          const opened = window.open(effectiveElement.content.linkUrl, '_blank', 'noopener,noreferrer');
          if (!opened) {
            window.location.assign(effectiveElement.content.linkUrl);
          }
        }
      };

      return (
        <DOMInteractiveButton
          element={effectiveElement}
          onClick={handleBtnClick}
          isCopied={isCopied}
        />
      );
    }

    // WISHES WALL CARD
    if (type === 'wishes-wall-card') {
      return <DOMWishesWall element={element} />;
    }

    // COUPLE QUOTE CONTACTS CARD
    if (type === 'couple-quote-contacts-card') {
      return <DOMCoupleContacts element={element} eventData={eventData} isPublishedDocument={isPublishedDocument} />;
    }

    // AUDIO PLAYER
    if (type === 'audio-player') {
      return <DOMAudioPlayer element={element} />;
    }

    // FALLING PETALS
    if (type === 'falling-petals') {
      return <DOMFallingPetals element={element} width={width} height={height} />;
    }

    return null;
  };

  const renderedContent = renderContent();
  if (!renderedContent) return null;

  return (
    <div 
      ref={elementRef}
      style={wrapperStyle}
      onClick={handleElementClick}
    >
      <div 
        className="wc-anim-entrance"
        style={entranceStyle}
      >
        <div
          className="wc-anim-permanent"
          style={permanentStyle}
        >
          {renderedContent}
        </div>
      </div>
    </div>
  );
};
