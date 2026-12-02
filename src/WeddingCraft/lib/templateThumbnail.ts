import { CanvasElement, WeddingDesignDocument } from '../types';

/**
 * Generates a compact square JPEG thumbnail data URL from a WeddingDesignDocument
 * without leaking GPU/canvas buffers or throwing on cross-origin images.
 */
export function generateDocumentSquareThumbnail(
  doc: WeddingDesignDocument,
  size: number = 280
): string | null {
  if (!doc || typeof doc !== 'object' || typeof document === 'undefined') {
    return null;
  }

  const canvasCfg = doc.canvas || { width: 720, height: 980, backgroundColor: '#FFFFFF' };
  const docW = Math.max(120, Number(canvasCfg.width) || 720);
  const docH = Math.max(120, Number(canvasCfg.height) || 980);
  const previewDocH = Math.min(docH, Math.round(docW * 1.45));

  const outSize = Math.max(96, Math.min(400, Math.round(size || 240)));
  const offscreen = document.createElement('canvas');
  offscreen.width = outSize;
  offscreen.height = outSize;

  const ctx = offscreen.getContext('2d');
  if (!ctx) return null;

  try {
    // Backdrop frame matching studio template cards
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, outSize, outSize);

    const pad = Math.round(outSize * 0.08);
    const maxBoxW = outSize - pad * 2;
    const maxBoxH = outSize - pad * 2;
    const scale = Math.min(maxBoxW / docW, maxBoxH / previewDocH);

    const drawW = docW * scale;
    const drawH = previewDocH * scale;
    const offsetX = (outSize - drawW) / 2;
    const offsetY = (outSize - drawH) / 2;

    // Page card shadow + background
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = Math.max(4, outSize * 0.04);
    ctx.shadowOffsetY = Math.max(2, outSize * 0.015);
    ctx.fillStyle = canvasCfg.backgroundColor || '#FFFFFF';
    ctx.fillRect(offsetX, offsetY, drawW, drawH);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(offsetX, offsetY, drawW, drawH);
    ctx.clip();

    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    const rawElements: CanvasElement[] = Array.isArray(doc.pages?.[0]?.elements)
      ? doc.pages[0].elements
      : Array.isArray((doc as any).elements)
      ? (doc as any).elements
      : [];

    const visibleElements = rawElements
      .filter((el) => el && typeof el === 'object' && el.visible !== false)
      .slice()
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

    const themePrimary = doc.theme?.palette?.primary || '#6A2534';
    const themeAccent = doc.theme?.palette?.accent || '#C4A484';

    for (const el of visibleElements) {
      const tr = el.transform || { x: 0, y: 0, width: 100, height: 40, rotation: 0 };
      const x = Number(tr.x) || 0;
      const y = Number(tr.y) || 0;
      const w = Math.max(2, Number(tr.width) || 100);
      const h = Math.max(2, Number(tr.height) || 40);

      if (y > previewDocH + 40 || y + h < -20) continue;

      const style = el.style || {};
      const content = el.content || {};
      const opacity = typeof style.opacity === 'number' ? Math.max(0, Math.min(1, style.opacity)) : 1;

      ctx.save();
      ctx.globalAlpha = opacity;
      if (tr.rotation) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate((tr.rotation * Math.PI) / 180);
        ctx.translate(-(x + w / 2), -(y + h / 2));
      }

      if (el.type === 'svg-shape') {
        const variant = style.variant || 'rectangle';
        const fill = variant === 'line' ? 'transparent' : style.fill || themePrimary;
        const stroke = style.stroke && style.stroke !== 'transparent' ? style.stroke : undefined;
        const sw = Number(style.strokeWidth) || (variant === 'line' ? 2 : 0);

        ctx.beginPath();
        if (variant === 'line') {
          const isVert = style.orientation === 'vertical';
          ctx.moveTo(isVert ? x + w / 2 : x, isVert ? y : y + h / 2);
          ctx.lineTo(isVert ? x + w / 2 : x + w, isVert ? y + h : y + h / 2);
          ctx.strokeStyle = stroke || style.fill || '#475569';
          ctx.lineWidth = Math.max(2, sw);
          ctx.stroke();
        } else if (variant === 'circle' || variant === 'oval' || variant === 'ovalo') {
          ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
          if (fill !== 'transparent') {
            ctx.fillStyle = fill;
            ctx.fill();
          }
          if (stroke && sw > 0) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = sw;
            ctx.stroke();
          }
        } else {
          ctx.rect(x, y, w, h);
          if (fill !== 'transparent') {
            ctx.fillStyle = fill;
            ctx.fill();
          }
          if (stroke && sw > 0) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = sw;
            ctx.stroke();
          }
        }
      } else if (el.type === 'image' || el.type === 'image-frame') {
        const src =
          el.type === 'image-frame'
            ? content.imageSrc || content.src || ''
            : content.src || content.url || content.originalSrc || '';

        if (src && src.startsWith('data:image/')) {
          // Only draw same-origin/inline data URIs onto export canvas to guarantee zero SecurityError
          const img = new window.Image();
          img.src = src;
          if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, x, y, w, h);
          } else {
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(x, y, w, h);
          }
        } else {
          ctx.fillStyle = el.type === 'image-frame' ? style.fill || '#EDE9E4' : 'rgba(203, 213, 225, 0.35)';
          ctx.fillRect(x, y, w, h);
        }
      } else if (el.type === 'text') {
        const rawText = String(content.text || '').trim();
        if (rawText) {
          const fontSize = Math.max(10, Number(style.fontSize) || 24);
          const fontWeight = style.fontWeight === 'bold' || style.fontWeight === 700 ? 'bold' : 'normal';
          const fontStyle = style.fontStyle === 'italic' ? 'italic' : 'normal';
          const family = style.fontFamily || 'Georgia, serif';
          ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${family}`;
          ctx.fillStyle = style.fill || style.color || '#1E293B';
          ctx.textBaseline = 'top';
          const align = (style.align as CanvasTextAlign) || 'center';
          ctx.textAlign = align;
          const anchorX = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
          const lines = rawText.split('\n').slice(0, 4);
          const lineH = fontSize * (Number(style.lineHeight) || 1.2);
          lines.forEach((line, i) => {
            ctx.fillText(line, anchorX, y + i * lineH, w);
          });
        }
      } else if (
        el.type === 'audio-player' ||
        el.type === 'interactive-button' ||
        el.type === 'countdown-widget' ||
        el.type === 'event-ceremony-card' ||
        el.type === 'event-reception-card' ||
        el.type === 'dress-code-card' ||
        el.type === 'wishes-wall-card' ||
        el.type === 'couple-quote-contacts-card'
      ) {
        ctx.fillStyle =
          style.backgroundColor ||
          style.fill ||
          (el.type === 'interactive-button' ? themePrimary : '#FFFFFF');
        ctx.strokeStyle = style.borderColor || themeAccent;
        ctx.lineWidth = 2;
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
      }

      ctx.restore();
    }

    ctx.restore();

    return offscreen.toDataURL('image/jpeg', 0.78);
  } catch {
    return null;
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }
}
