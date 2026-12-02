export interface RecolorSvgResult {
  svgText: string;
  dataUrl: string;
}

export interface RecolorSvgOptions {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export function recolorSvgAdvanced(rawSvgText: string, options: RecolorSvgOptions): RecolorSvgResult {
  if (!rawSvgText) return { svgText: '', dataUrl: '' };
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvgText, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');

    if (!svgEl) {
      return { svgText: rawSvgText, dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvgText)}` };
    }

    const shapes = Array.from(doc.querySelectorAll('path, circle, rect, polygon, polyline, ellipse, line, g, shape, use'));
    const allElements = [svgEl, ...shapes];

    // Clean internal <style> blocks if they force fixed colors
    doc.querySelectorAll('style').forEach(sNode => {
      let cssText = sNode.textContent || '';
      if (options.fill !== undefined) {
        cssText = cssText.replace(/fill\s*:\s*[^;}]+/gi, `fill: ${options.fill}`);
      }
      if (options.stroke !== undefined) {
        cssText = cssText.replace(/stroke\s*:\s*[^;}]+/gi, `stroke: ${options.stroke}`);
      }
      if (options.strokeWidth !== undefined) {
        cssText = cssText.replace(/stroke-width\s*:\s*[^;}]+/gi, `stroke-width: ${options.strokeWidth}px`);
      }
      sNode.textContent = cssText;
    });

    // 1. Fill Color
    if (options.fill !== undefined) {
      const fillVal = options.fill || 'transparent';
      allElements.forEach(el => {
        const curFill = el.getAttribute('fill');
        if (curFill !== 'none') {
          el.setAttribute('fill', fillVal);
        }
        const styleAttr = el.getAttribute('style');
        if (styleAttr && /fill\s*:/i.test(styleAttr)) {
          const cleanStyle = styleAttr.replace(/fill\s*:\s*[^;]+/gi, `fill:${fillVal}`);
          el.setAttribute('style', cleanStyle);
        }
      });
    }

    // 2. Stroke Color
    if (options.stroke !== undefined) {
      const strokeVal = options.stroke || 'transparent';
      allElements.forEach(el => {
        const curStroke = el.getAttribute('stroke');
        if (curStroke !== 'none') {
          el.setAttribute('stroke', strokeVal);
        }
        const styleAttr = el.getAttribute('style');
        if (styleAttr && /stroke\s*:/i.test(styleAttr)) {
          const cleanStyle = styleAttr.replace(/stroke\s*:\s*[^;]+/gi, `stroke:${strokeVal}`);
          el.setAttribute('style', cleanStyle);
        }
      });
    }

    // 3. Stroke Width
    if (options.strokeWidth !== undefined && options.strokeWidth >= 0) {
      const sw = String(options.strokeWidth);
      allElements.forEach(el => {
        if (options.strokeWidth! > 0) {
          el.setAttribute('stroke-width', sw);
          const styleAttr = el.getAttribute('style');
          if (styleAttr && /stroke-width\s*:/i.test(styleAttr)) {
            const cleanStyle = styleAttr.replace(/stroke-width\s*:\s*[^;]+/gi, `stroke-width:${sw}px`);
            el.setAttribute('style', cleanStyle);
          }
        } else {
          el.removeAttribute('stroke-width');
          const styleAttr = el.getAttribute('style');
          if (styleAttr && /stroke-width\s*:/i.test(styleAttr)) {
            const cleanStyle = styleAttr.replace(/stroke-width\s*:\s*[^;]+/gi, 'stroke-width:0px');
            el.setAttribute('style', cleanStyle);
          }
        }
      });
    }

    const updatedText = new XMLSerializer().serializeToString(doc);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(updatedText)}`;
    return { svgText: updatedText, dataUrl };
  } catch (err) {
    console.error('[recolorSvgAdvanced] Error parsing SVG:', err);
    return { svgText: rawSvgText, dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvgText)}` };
  }
}

export function recolorSvg(svgText: string, color: string): RecolorSvgResult {
  return recolorSvgAdvanced(svgText, { fill: color });
}



export interface PreparedSvgContent {
  src: string;
  originalSrc: string;
  rawSvgText: string;
  svgText: string;
  dataUrl: string;
}

export function prepareSvgElementContent(rawSvgText: string, color?: string): PreparedSvgContent {
  const effectiveColor = color || '#2D3748';
  const recolored = color
    ? recolorSvg(rawSvgText, effectiveColor)
    : { svgText: rawSvgText, dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvgText)}` };
  const encodedOriginal = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvgText)}`;

  return {
    src: recolored.dataUrl,
    originalSrc: encodedOriginal,
    rawSvgText,
    svgText: recolored.svgText,
    dataUrl: recolored.dataUrl,
  };
}

export function extractSvgTextFromSrc(src: string): string {
  if (!src) return '';
  if (src.startsWith('data:image/svg+xml;charset=utf-8,')) {
    return decodeURIComponent(src.replace('data:image/svg+xml;charset=utf-8,', ''));
  }
  if (src.startsWith('data:image/svg+xml;base64,')) {
    try {
      return atob(src.replace('data:image/svg+xml;base64,', ''));
    } catch {
      return '';
    }
  }
  if (src.startsWith('<svg')) return src;
  return '';
}

