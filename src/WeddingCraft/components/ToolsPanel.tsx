import React, { useRef, useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import {
  Type,
  Square,
  Circle,
  Heart,
  Image as ImageIcon,
  Music,
  MapPin,
  Clock,
  Shapes,
  Frame,
  Layers,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Minus,
  Church,
  PartyPopper,
  Shirt,
  MessageSquareHeart,
  CalendarDays,
  Quote,
  Building2,
  Plus,
  UserCheck,
  Flower2,
  Upload
} from 'lucide-react';
import { LayersPanel } from './LayersPanel';
import { processAndOptimizeImage, uploadImageToCloudStorage } from '../../lib/storageUtils';
import { prepareSvgElementContent } from '../lib/svgUtils';
import { resolveReceptionMapsUrl } from '../lib/canvasElementUtils';
import { DEFAULT_FALLING_PETALS_CONFIG, clampFallingPetalsTransform } from '../lib/fallingPetalsEngine';
import { useWedding } from '../../context/WeddingContext';
import { FONT_CATALOG } from '../lib/fontCatalog';
import { loadGoogleFont } from '../lib/fontLoader';

export type LeftToolCategory =
  | 'select'
  | 'templates'
  | 'layers'
  | 'text'
  | 'shapes'
  | 'containers'
  | 'image'
  | 'object'
  | 'countdown'
  | 'audio'
  | 'rsvp'
  | 'location'
  | 'event-details'
  | 'animations'
  | 'petals';

interface ToolsPanelProps {
  activeCategory?: LeftToolCategory;
  searchQuery?: string;
  onSelectSelectTool?: () => void;
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  activeCategory,
  searchQuery = '',
  onSelectSelectTool
}) => {
  const addElement = useEditorStore((s) => s.addElement);
  const updateElement = useEditorStore((s) => s.updateElement);
  const eventData = useEditorStore((s) => s.eventData);
  const selectedElementIds = useEditorStore((s) => s.selectedElementIds);
  const canvasWidth = useEditorStore((s) => s.document.canvas.width);
  const canvasHeight = useEditorStore((s) => s.document.canvas.height);
  const themeFonts = useEditorStore((s) => s.document.theme?.fonts);
  const elements = useEditorStore((s) => s.document.pages[0]?.elements || []);
  const { settings, activeWedding } = useWedding();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [shapesExpanded, setShapesExpanded] = useState(true);
  const [containerShapesExpanded, setContainerShapesExpanded] = useState(true);
  const [eventDetailsExpanded, setEventDetailsExpanded] = useState(true);
  const [layersExpanded, setLayersExpanded] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesQuery = (label: string) =>
    !normalizedQuery || label.toLowerCase().includes(normalizedQuery);

  const eventNameStr =
    settings?.coupleNames?.trim() ||
    activeWedding?.coupleNames?.trim() ||
    '';

  const ceremonyVenue = settings?.ceremonyVenue || eventData?.ceremonyVenue;
  const receptionVenue = settings?.receptionVenue || eventData?.receptionVenue;
  const allAdditionalVenues = settings?.additionalVenues || eventData?.additionalVenues || [];

  const handleAddCoupleNames = () => {
    const canvasW = canvasWidth || 375;
    const targetW = Math.min(360, Math.round(canvasW * 0.9));
    const targetX = Math.max(10, Math.round((canvasW - targetW) / 2));
    const elCount = useEditorStore.getState().document.pages[0].elements.length;

    addElement({
      type: 'text',
      content: { text: eventNameStr },
      style: {
        fontFamily: themeFonts?.title || 'Playfair Display',
        fontSize: 34,
        fontWeight: 'bold',
        color: '#2D2A26',
        align: 'center',
        opacity: 1,
        letterSpacing: 1
      },
      transform: { x: targetX, y: 120, width: targetW, height: 60, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: elCount,
      locked: false,
      visible: true
    });
  };

  const handleAddEventFieldText = (fieldType: string, defaultText: string, dataBinding?: any) => {
    let tText = defaultText;
    if (fieldType === 'coupleNames') {
      tText = eventNameStr || 'Nombre del Evento';
    } else if (fieldType === 'ceremonyVenue') {
      tText = ceremonyVenue?.name || 'Sede de la Ceremonia Religiosa';
    } else if (fieldType === 'receptionVenue') {
      tText = receptionVenue?.name || 'Sede de la Recepción & Fiesta';
    }

    const canvasW = canvasWidth || 720;
    const targetW = Math.min(340, Math.round(canvasW * 0.9));
    const targetX = Math.max(20, Math.round((canvasW - targetW) / 2));
    const elCount = useEditorStore.getState().document.pages[0].elements.length;

    addElement({
      type: 'text',
      content: { text: tText },
      style: {
        fontFamily: themeFonts?.title || 'Playfair Display',
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2D2A26',
        align: 'center',
        opacity: 1
      },
      transform: { x: targetX, y: 150, width: targetW, height: 50, rotation: 0, scaleX: 1, scaleY: 1 },
      dataBinding: dataBinding,
      zIndex: elCount,
      locked: false,
      visible: true
    });
  };

  const handleAddVenueCard = (venue: {
    name: string;
    type?: string;
    address?: string;
    time?: string;
    googleMapsUrl?: string;
    wazeUrl?: string;
    notes?: string;
  }) => {
    const vName = venue.name || 'Sede Adicional';
    const vAddress = venue.address || 'Dirección de la sede';
    const vTime = venue.time || '15:00 hrs';
    const gMaps = venue.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vName + ' ' + vAddress)}`;
    const waze = venue.wazeUrl || `https://waze.com/ul?q=${encodeURIComponent(vName + ' ' + vAddress)}`;
    const badge = venue.type || 'Sede Adicional';

    const canvasW = canvasWidth || 375;
    const targetW = Math.min(340, Math.round(canvasW * 0.9));
    const targetX = Math.max(15, Math.round((canvasW - targetW) / 2));
    const elCount = useEditorStore.getState().document.pages[0].elements.length;

    addElement({
      type: 'event-ceremony-card',
      content: {
        badge: `📍 ${badge}`,
        venueName: vName,
        time: vTime,
        address: vAddress,
        googleMapsUrl: gMaps,
        wazeUrl: waze
      },
      style: {
        backgroundColor: '#FAF8F5',
        borderColor: '#EADDCE',
        titleColor: '#2D2A26',
        color: '#524B42',
        accentColor: '#B08D57',
        borderRadius: 20
      },
      transform: { x: targetX, y: 240, width: targetW, height: 180, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: elCount,
      locked: false,
      visible: true
    });
  };

  const handleAddCeremonyCard = () => {
    const venue = ceremonyVenue;
    const vName = venue?.name || eventData?.venueName || 'Parroquia Nuestra Señora';
    const vAddress = venue?.address || eventData?.venueAddress || 'Av. Principal #123, Zona Colonial';
    const vTime = venue?.time || '17:00 hrs (Puntual)';
    const gMaps = venue?.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vName + ' ' + vAddress)}`;
    const waze = venue?.wazeUrl || `https://waze.com/ul?q=${encodeURIComponent(vName + ' ' + vAddress)}`;

    addElement({
      type: 'event-ceremony-card',
      content: {
        badge: 'Ceremonia Religiosa',
        venueName: vName,
        time: vTime,
        address: vAddress,
        googleMapsUrl: gMaps,
        wazeUrl: waze
      },
      style: {
        backgroundColor: '#FAF8F5',
        borderColor: '#EADDCE',
        titleColor: '#2D2A26',
        color: '#524B42',
        accentColor: '#8A9A86',
        borderRadius: 20
      },
      transform: { x: 40, y: 160, width: 340, height: 180, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddReceptionCard = () => {
    const venue = receptionVenue || eventData?.receptionVenue;
    const vName = venue?.name || 'Hacienda Villa del Sol';
    const vAddress = venue?.address || 'Carretera Los Olivos Km 4.5';
    const vTime = venue?.time || '19:30 hrs';
    const gMaps = venue?.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vName + ' ' + vAddress)}`;
    const waze = venue?.wazeUrl || `https://waze.com/ul?q=${encodeURIComponent(vName + ' ' + vAddress)}`;

    addElement({
      type: 'event-reception-card',
      content: {
        badge: 'Recepción & Fiesta',
        venueName: vName,
        time: vTime,
        address: vAddress,
        googleMapsUrl: gMaps,
        wazeUrl: waze
      },
      style: {
        backgroundColor: '#FAF8F5',
        borderColor: '#EADDCE',
        titleColor: '#2D2A26',
        color: '#524B42',
        accentColor: '#C5A880',
        borderRadius: 20
      },
      transform: { x: 40, y: 360, width: 340, height: 180, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddDressCode = () => {
    addElement({
      type: 'dress-code-card',
      content: {
        styleName: eventData?.dressCodeStyle || 'Formal Rigurosa',
        description: eventData?.dressCodeDescription || 'Damas: Vestido largo de gala en tonos tierra o pastel. Caballeros: Traje oscuro o smoking formal.',
        suggestedColors: eventData?.suggestedColors || [
          { name: 'Esmeralda', hex: '#2A4736' },
          { name: 'Salvia', hex: '#8A9A86' },
          { name: 'Champán', hex: '#D4AF37' },
          { name: 'Arena', hex: '#C5A880' }
        ]
      },
      style: {
        backgroundColor: '#FAF8F5',
        borderColor: '#EADDCE',
        titleColor: '#2D2A26',
        color: '#524B42',
        accentColor: '#C5A880',
        borderRadius: 20
      },
      transform: { x: 40, y: 560, width: 340, height: 190, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddWishesWall = () => {
    addElement({
      type: 'wishes-wall-card',
      content: {
        title: 'Muro de los Deseos',
        subtitle: 'Deseos y bendiciones de nuestros invitados',
        wishes: eventData?.sampleWishes || [
          { author: 'Familia Ramírez', message: '¡Que su hogar siempre rebose de alegría, paz y amor incondicional!' },
          { author: 'Carlos y Sofía', message: '¡Felicitaciones en esta nueva etapa! Los queremos un montón.' }
        ]
      },
      style: {
        backgroundColor: '#FAF8F5',
        borderColor: '#EADDCE',
        titleColor: '#2D2A26',
        color: '#524B42',
        accentColor: '#C5A880',
        borderRadius: 20
      },
      transform: { x: 40, y: 770, width: 340, height: 230, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddCoupleQuoteContacts = () => {
    const names = eventData?.coupleNames ? `${eventData.coupleNames[0]} & ${eventData.coupleNames[1]}` : 'Romina & Herly';
    const quote = eventData?.romanticQuote || 'El amor no se mira, se siente, y aún más cuando se comparte con quienes amamos. ¡Gracias por acompañarnos!';
    addElement({
      type: 'couple-quote-contacts-card',
      content: {
        badge: '💍 Frase, Nombres & Contactos',
        coupleNames: names,
        quote: quote,
        weddingDate: '15 de Noviembre de 2026',
        contactTitle: 'Confirmación & Contactos',
        contactPhone: '+54 9 11 1234-5678',
        contactEmail: 'contacto@nuestraboda.com',
        contactNote: 'Por favor confirma tu asistencia lo antes posible.'
      },
      style: {
        backgroundColor: '#FAF8F5',
        borderColor: '#EADDCE',
        titleColor: '#2D2A26',
        color: '#524B42',
        accentColor: '#C5A880',
        borderRadius: 20,
        titleFontFamily: 'Playfair Display',
        fontFamily: 'Montserrat',
        align: 'center',
        titleFontSize: 22,
        bodyFontSize: 12,
        badgeFontSize: 10
      },
      transform: { x: 40, y: 160, width: 340, height: 250, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddText = (customStyle?: { fontFamily?: string; fontSize?: number; fontWeight?: string; text?: string }) => {
    addElement({
      type: 'text',
      content: { text: customStyle?.text || 'Nuevo Texto' },
      style: {
        fontFamily: customStyle?.fontFamily || 'Playfair Display',
        fontSize: customStyle?.fontSize || 32,
        fontWeight: customStyle?.fontWeight || 'normal',
        color: '#2D3748',
        align: 'center',
        opacity: 1
      },
      transform: { x: 50, y: 50, width: 250, height: 50, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddVectorShape = (variant: 'rectangle' | 'circle' | 'line' | 'oval') => {
    const isCircle = variant === 'circle';
    const isLine = variant === 'line';
    const isOval = variant === 'oval';

    addElement({
      type: 'svg-shape',
      content: { svgPath: '' },
      style: {
        variant: variant,
        orientation: isLine ? 'horizontal' : undefined,
        lineStyle: isLine ? 'solid' : undefined,
        lineCap: isLine ? 'round' : undefined,
        fill: isLine ? 'transparent' : '#CBD5E1',
        stroke: '#2D3748',
        strokeWidth: isLine ? 2 : 1,
        borderRadius: isCircle ? 999 : 8,
        opacity: 1
      },
      transform: {
        x: 60,
        y: 120,
        width: isLine ? 240 : isOval ? 200 : isCircle ? 140 : 160,
        height: isLine ? 24 : isOval ? 130 : isCircle ? 140 : 120,
        rotation: 0,
        scaleX: 1,
        scaleY: 1
      },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddShapeContainer = (shapeVariant: 'rectangle' | 'circle' | 'oval' | 'arch' | 'heart' = 'rectangle') => {
    const isCircle = shapeVariant === 'circle';
    const isOval = shapeVariant === 'oval';
    const isArch = shapeVariant === 'arch';

    addElement({
      type: 'image-frame',
      content: {
        imageSrc: null,
        shapeVariant: shapeVariant,
        objectFit: 'cover'
      },
      style: {
        fill: '#F1F5F9',
        stroke: '#94A3B8',
        strokeWidth: 2,
        borderRadius: isCircle ? 999 : isArch ? 110 : 20,
        opacity: 1
      },
      transform: {
        x: 75,
        y: 150,
        width: isOval ? 240 : 220,
        height: isArch ? 260 : isOval ? 160 : 220,
        rotation: 0,
        scaleX: 1,
        scaleY: 1
      },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddCountdown = () => {
    addElement({
      type: 'countdown-widget',
      content: {
        targetDate: '2026-12-31T00:00:00.000Z',
        title: 'Faltan',
        expiredMessage: '¡Llegó el gran día!'
      },
      style: {
        backgroundColor: '#FFFFFF',
        numberColor: '#2D3748',
        titleColor: '#2D3748',
        labelColor: '#666666',
        variant: 'cards',
        opacity: 1
      },
      transform: { x: 45, y: 200, width: 285, height: 80, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddLocationButton = () => {
    const mergedReceptionVenue = {
      ...(eventData?.receptionVenue || {}),
      ...(activeWedding?.settings?.receptionVenue || {}),
      ...(settings?.receptionVenue || {}),
      googleMapsUrl:
        settings?.receptionVenue?.googleMapsUrl?.trim() ||
        activeWedding?.settings?.receptionVenue?.googleMapsUrl?.trim() ||
        eventData?.receptionVenue?.googleMapsUrl?.trim() ||
        '',
      wazeUrl:
        settings?.receptionVenue?.wazeUrl?.trim() ||
        activeWedding?.settings?.receptionVenue?.wazeUrl?.trim() ||
        eventData?.receptionVenue?.wazeUrl?.trim() ||
        ''
    };
    const receptionMapsUrl = resolveReceptionMapsUrl(mergedReceptionVenue);

    addElement({
      type: 'interactive-button',
      content: {
        text: '📍 Cómo Llegar / Ubicación',
        actionType: 'open-url',
        linkUrl: receptionMapsUrl,
        locationSource: 'receptionVenue'
      },
      style: {
        backgroundColor: '#2D3748',
        color: '#FFFFFF',
        variant: 'solid',
        borderRadius: 16,
        fontSize: 14,
        fontFamily: 'Montserrat',
        opacity: 1
      },
      transform: { x: 50, y: 300, width: 220, height: 46, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddRsvpButton = () => {
    const canvasW = canvasWidth || 375;
    const targetW = Math.min(260, Math.round(canvasW * 0.8));
    const targetX = Math.max(20, Math.round((canvasW - targetW) / 2));

    addElement({
      type: 'interactive-button',
      content: {
        text: 'CONFIRMAR ASISTENCIA',
        actionType: 'rsvp',
        linkUrl: '#rsvp-section',
        interactive: true
      },
      style: {
        backgroundColor: '#2D3748',
        color: '#FFFFFF',
        variant: 'solid',
        borderRadius: 20,
        borderWidth: 0,
        borderColor: '#2D3748',
        fontSize: 14,
        fontWeight: 'bold',
        fontStyle: 'normal',
        fontFamily: 'Montserrat',
        align: 'center',
        opacity: 1
      },
      transform: { x: targetX, y: 220, width: targetW, height: 50, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddFallingPetals = () => {
    const canvasW = canvasWidth || 720;
    const canvasH = canvasHeight || 980;
    const areaHeight = Math.min(600, canvasH);
    const clampedTransform = clampFallingPetalsTransform(
      { x: 0, y: 0, width: canvasW, height: areaHeight, rotation: 0, scaleX: 1, scaleY: 1 },
      canvasW,
      canvasH
    );

    addElement({
      type: 'falling-petals',
      content: { ...DEFAULT_FALLING_PETALS_CONFIG },
      style: { opacity: 1 },
      transform: clampedTransform,
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleAddAudioPlayer = () => {
    addElement({
      type: 'audio-player',
      content: { src: '', title: 'Canción' },
      style: { backgroundColor: '#EBEBEB', color: '#2D3748', borderRadius: 24 },
      transform: { x: 50, y: 150, width: 250, height: 60, rotation: 0, scaleX: 1, scaleY: 1 },
      zIndex: useEditorStore.getState().document.pages[0].elements.length,
      locked: false,
      visible: true
    });
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const elId = Date.now().toString();
      const currentEvtId = eventData?.eventId || 'default';
      const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

      if (isSvg) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const svgText = ev.target?.result as string;
          const initialColor = '#2D3748';
          const prepared = prepareSvgElementContent(svgText, initialColor);

          const img = new Image();
          img.onload = () => {
            const w = Math.min(img.width || 180, 260);
            const h = Math.min(img.height || 180, 260 * ((img.height || 180) / (img.width || 180)));
            addElement({
              id: elId,
              type: 'image',
              content: {
                src: prepared.src,
                originalSrc: prepared.originalSrc,
                isSvg: true,
                rawSvgText: prepared.rawSvgText,
                svgText: prepared.svgText,
                naturalWidth: img.width || 200,
                naturalHeight: img.height || 200,
                isTransparent: true
              },
              style: {
                maskId: null,
                frameId: null,
                objectFit: 'cover',
                cropX: 0,
                cropY: 0,
                cropScale: 1,
                fill: initialColor,
                filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
              },
              transform: { x: 50, y: 50, width: w, height: h, rotation: 0, scaleX: 1, scaleY: 1 },
              zIndex: (useEditorStore.getState().document.pages[0]?.elements?.length || 0) + 1,
              locked: false,
              visible: true
            });
          };
          img.src = prepared.src;
        };
        reader.readAsText(file);
      } else {
        processAndOptimizeImage(file, 1200, 0.85)
          .then(({ dataUrl }) => {
            const img = new Image();
            img.onload = () => {
              addElement({
                id: elId,
                type: 'image',
                content: { src: dataUrl, originalSrc: dataUrl, naturalWidth: img.width, naturalHeight: img.height },
                style: {
                  maskId: null,
                  frameId: null,
                  objectFit: 'cover',
                  cropX: 0,
                  cropY: 0,
                  cropScale: 1,
                  filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
                },
                transform: {
                  x: 50,
                  y: 50,
                  width: Math.min(img.width / 2, 350),
                  height: Math.min(img.height / 2, 350 * (img.height / img.width)),
                  rotation: 0,
                  scaleX: 1,
                  scaleY: 1
                },
                zIndex: (useEditorStore.getState().document.pages[0]?.elements?.length || 0) + 1,
                locked: false,
                visible: true
              });

              uploadImageToCloudStorage(file, `weddingcraft_images/${currentEvtId}`)
                .then(({ url, isCloudStorage }) => {
                  if (isCloudStorage && url) {
                    useEditorStore.getState().updateElement(elId, {
                      content: {
                        ...useEditorStore.getState().document.pages[0].elements.find((el) => el.id === elId)?.content,
                        src: url,
                        originalSrc: url
                      }
                    });
                  }
                })
                .catch((err) => console.warn('Background storage upload error:', err));
            };
            img.src = dataUrl;
          })
          .catch((err) => {
            console.error('Error optimizing image:', err);
          });
      }
    }
    e.target.value = '';
  };

  const handleSvgObjectFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('El archivo SVG excede los 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const svgText = ev.target?.result as string;
        const initialColor = '#2D3748';
        const prepared = prepareSvgElementContent(svgText, initialColor);

        const img = new Image();
        img.onload = () => {
          const w = Math.min(img.width || 150, 180);
          const h = Math.min(img.height || 150, 180 * ((img.height || 150) / (img.width || 150)));
          addElement({
            type: 'image',
            content: {
              src: prepared.src,
              originalSrc: prepared.originalSrc,
              isSvg: true,
              rawSvgText: prepared.rawSvgText,
              svgText: prepared.svgText,
              naturalWidth: img.width || 150,
              naturalHeight: img.height || 150,
              isTransparent: true
            },
            style: {
              maskId: null,
              frameId: null,
              objectFit: 'cover',
              cropX: 0,
              cropY: 0,
              cropScale: 1,
              fill: initialColor,
              filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
            },
            transform: {
              x: 50,
              y: 50,
              width: w,
              height: h,
              rotation: 0,
              scaleX: 1,
              scaleY: 1
            },
            zIndex: useEditorStore.getState().document.pages[0].elements.length,
            locked: false,
            visible: true
          });
        };
        img.src = prepared.src;
      };
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  const existingImages = elements.filter((el) => el.type === 'image' && !el.content?.isSvg && el.content?.src);
  const existingSvgs = elements.filter((el) => el.type === 'image' && el.content?.isSvg && el.content?.src);

  const cardBtnClass =
    'w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 transition-colors cursor-pointer text-left';

  const renderSection = (section: LeftToolCategory) => {
    switch (section) {
      case 'text': {
        const filteredFonts = FONT_CATALOG.filter((f) =>
          matchesQuery(f.name || f.family)
        ).slice(0, 12);
        return (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => handleAddText()}
              className="w-full py-2.5 px-3 rounded-xl wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Type className="w-4 h-4 shrink-0" />
              <span>Agregar caja de texto</span>
            </button>

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-500">Estilos rápidos de texto</p>
              <button
                type="button"
                onClick={() => handleAddText({ fontFamily: themeFonts?.title || 'Playfair Display', fontSize: 36, fontWeight: 'bold', text: 'Título Principal' })}
                className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="block text-base font-bold text-slate-900" style={{ fontFamily: themeFonts?.title || 'Playfair Display' }}>
                  Agregar un título
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleAddText({ fontFamily: themeFonts?.body || 'Montserrat', fontSize: 20, fontWeight: '600', text: 'Subtítulo del Evento' })}
                className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="block text-sm font-semibold text-slate-800" style={{ fontFamily: themeFonts?.body || 'Montserrat' }}>
                  Agregar un subtítulo
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleAddText({ fontFamily: themeFonts?.body || 'Plus Jakarta Sans', fontSize: 14, fontWeight: 'normal', text: 'Texto descriptivo de la invitación' })}
                className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="block text-xs text-slate-600">Agregar texto de cuerpo</span>
              </button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Tipografías del catálogo</p>
              <div className="grid grid-cols-1 gap-1.5">
                {filteredFonts.map((font) => (
                  <button
                    key={font.family}
                    type="button"
                    onClick={async () => {
                      await loadGoogleFont(font.family, font.weights);
                      const selectedText = elements.find(
                        (el) => selectedElementIds.includes(el.id) && el.type === 'text'
                      );
                      if (selectedText) {
                        updateElement(selectedText.id, {
                          style: { ...selectedText.style, fontFamily: font.family, isDefaultStyle: false }
                        });
                      } else {
                        handleAddText({ fontFamily: font.family, text: font.name || font.family });
                      }
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <span className="text-sm text-slate-800 truncate" style={{ fontFamily: font.family }}>
                      {font.name || font.family}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0 ml-2">{font.category}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'shapes': {
        const shapeItems = [
          { id: 'rectangle' as const, label: 'Rectángulo', hint: 'Contenedor o fondo', icon: <Square className="w-5 h-5 text-slate-700" /> },
          { id: 'circle' as const, label: 'Círculo', hint: 'Forma circular perfecta', icon: <Circle className="w-5 h-5 text-slate-700" /> },
          { id: 'oval' as const, label: 'Óvalo', hint: 'Elipse decorativa', icon: <div className="w-5 h-3.5 rounded-full border-2 border-slate-700" /> },
          { id: 'line' as const, label: 'Línea', hint: 'Separador horizontal/vertical', icon: <Minus className="w-5 h-5 text-slate-700" /> }
        ].filter((item) => matchesQuery(item.label));

        return (
          <div className="grid grid-cols-2 gap-2">
            {shapeItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAddVectorShape(item.id)}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 transition-colors cursor-pointer"
                title={item.hint}
              >
                <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-xs font-medium text-slate-800 truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        );
      }

      case 'containers': {
        const containerItems = [
          { id: 'rectangle' as const, label: 'Rectángulo', icon: <Square className="w-5 h-5 text-indigo-600" /> },
          { id: 'circle' as const, label: 'Círculo', icon: <Circle className="w-5 h-5 text-indigo-600" /> },
          { id: 'oval' as const, label: 'Óvalo', icon: <div className="w-5 h-3.5 rounded-full border-2 border-indigo-600" /> },
          { id: 'arch' as const, label: 'Arco Boda', icon: <Frame className="w-5 h-5 text-indigo-600" /> },
          { id: 'heart' as const, label: 'Corazón', icon: <Heart className="w-5 h-5 text-rose-500" /> }
        ].filter((item) => matchesQuery(item.label));

        return (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 leading-relaxed">
              Marcos de recorte para fotografías. Inserta un contenedor y haz doble clic sobre él en el lienzo para cargar una foto.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {containerItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddShapeContainer(item.id)}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-xs font-medium text-slate-800 truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'image':
        return (
          <div className="space-y-4">
            <div className="relative">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                onChange={handleImageFileChange}
              />
              <button
                type="button"
                className="w-full py-2.5 px-3 rounded-xl wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Subir imagen</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Compatible con PNG, JPG, WEBP y SVG. Las imágenes se optimizan automáticamente y se sincronizan con Casanovia.
            </p>

            {existingImages.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500">
                  Imágenes en este diseño ({existingImages.length})
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {existingImages.map((imgEl) => (
                    <button
                      key={imgEl.id}
                      type="button"
                      onClick={() => useEditorStore.getState().selectElements([imgEl.id])}
                      className={`aspect-square rounded-lg overflow-hidden border transition-all cursor-pointer bg-slate-50 ${
                        selectedElementIds.includes(imgEl.id)
                          ? 'border-[#6A2534] ring-2 ring-[#6A2534]/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      title="Seleccionar imagen en el lienzo"
                    >
                      <img
                        src={imgEl.content.src}
                        alt="Recurso del diseño"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'object':
        return (
          <div className="space-y-4">
            <div className="relative">
              <input
                type="file"
                accept="image/svg+xml,.svg"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                onChange={handleSvgObjectFileChange}
              />
              <button
                type="button"
                className="w-full py-2.5 px-3 rounded-xl wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Subir gráfico vectorial (SVG)</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Los objetos SVG permiten cambiar color de relleno, borde y grosor directamente desde la barra contextual o el inspector.
            </p>

            {existingSvgs.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500">
                  Objetos SVG en este diseño ({existingSvgs.length})
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {existingSvgs.map((svgEl) => (
                    <button
                      key={svgEl.id}
                      type="button"
                      onClick={() => useEditorStore.getState().selectElements([svgEl.id])}
                      className={`aspect-square rounded-lg p-2 overflow-hidden border transition-all cursor-pointer bg-slate-50 flex items-center justify-center ${
                        selectedElementIds.includes(svgEl.id)
                          ? 'border-[#6A2534] ring-2 ring-[#6A2534]/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      title="Seleccionar objeto SVG en el lienzo"
                    >
                      <img
                        src={svgEl.content.src}
                        alt="Objeto SVG"
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'countdown':
        return (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                <Clock className="w-4 h-4 text-[#6A2534]" />
                <span>Reloj de Cuenta Regresiva</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Muestra los días, horas, minutos y segundos restantes hasta la fecha del evento.
              </p>
              <button
                type="button"
                onClick={handleAddCountdown}
                className="w-full py-2 px-3 rounded-lg wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insertar cuenta regresiva</span>
              </button>
            </div>
          </div>
        );

      case 'audio':
        return (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                <Music className="w-4 h-4 text-[#6A2534]" />
                <span>Reproductor de Audio</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Agrega música de fondo a la invitación. Podrás subir tu archivo MP3, WAV u OGG desde el inspector derecho al seleccionarlo.
              </p>
              <button
                type="button"
                onClick={handleAddAudioPlayer}
                className="w-full py-2 px-3 rounded-lg wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insertar reproductor</span>
              </button>
            </div>
          </div>
        );

      case 'rsvp':
        return (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                <UserCheck className="w-4 h-4 text-emerald-700" />
                <span>Confirmación de Asistencia (RSVP)</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Botón interactivo conectado al módulo de confirmación de asistencia en tiempo real de Casanovia.
              </p>
              <button
                type="button"
                onClick={handleAddRsvpButton}
                className="w-full py-2 px-3 rounded-lg wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insertar botón RSVP</span>
              </button>
            </div>
          </div>
        );

      case 'location':
        return (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                <MapPin className="w-4 h-4 text-rose-600" />
                <span>Botón de Ubicación</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Abre Google Maps o Waze con la sede configurada para la Recepción & Fiesta
                {receptionVenue?.name ? ` (${receptionVenue.name})` : ''}.
              </p>
              <button
                type="button"
                onClick={handleAddLocationButton}
                className="w-full py-2 px-3 rounded-lg wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insertar botón de ubicación</span>
              </button>
            </div>
          </div>
        );

      case 'petals':
        return (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                <Flower2 className="w-4 h-4 text-pink-600" />
                <span>Pétalos cayendo</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Inserta un área independiente de partículas animadas con paleta, viento, densidad y duración configurables.
              </p>
              <button
                type="button"
                onClick={handleAddFallingPetals}
                className="w-full py-2 px-3 rounded-lg wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insertar pétalos cayendo</span>
              </button>
            </div>
          </div>
        );

      case 'event-details':
        return (
          <div className="space-y-2">
            {matchesQuery('Nombre del Evento') && (
              <button
                type="button"
                onClick={handleAddCoupleNames}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
                title={`Insertar Nombre del Evento: ${eventNameStr}`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                  <div className="text-left truncate">
                    <span className="block font-semibold text-slate-800">Nombre del Evento</span>
                    <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">{eventNameStr || 'Novios'}</span>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A2534] shrink-0 ml-1" />
              </button>
            )}

            <div className="pt-2 pb-0.5">
              <span className="text-[11px] font-semibold text-slate-500">Textos vinculados al evento</span>
            </div>

            {matchesQuery('Texto Nombre del Evento') && (
              <button
                type="button"
                onClick={() => handleAddEventFieldText('coupleNames', eventNameStr || 'Nombre del Evento', { field: 'coupleNames', format: '{{0}} & {{1}}' })}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Type className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <div className="text-left truncate">
                    <span className="block font-semibold text-slate-800">Texto: Nombre del Evento</span>
                    <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">{eventNameStr || 'Nombres'}</span>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 ml-1" />
              </button>
            )}

            {matchesQuery('Texto Ceremonia Religiosa') && (
              <button
                type="button"
                onClick={() => handleAddEventFieldText('ceremonyVenue', ceremonyVenue?.name || 'Sede de la Ceremonia Religiosa', { field: 'venueName' })}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Type className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <div className="text-left truncate">
                    <span className="block font-semibold text-slate-800">Texto: Ceremonia Religiosa</span>
                    <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">{ceremonyVenue?.name || 'Sede Ceremonia'}</span>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 ml-1" />
              </button>
            )}

            {matchesQuery('Texto Recepción Fiesta') && (
              <button
                type="button"
                onClick={() => handleAddEventFieldText('receptionVenue', receptionVenue?.name || 'Sede de la Recepción & Fiesta', { field: 'venueName' })}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Type className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <div className="text-left truncate">
                    <span className="block font-semibold text-slate-800">Texto: Recepción & Fiesta</span>
                    <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">{receptionVenue?.name || 'Sede Recepción'}</span>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 ml-1" />
              </button>
            )}

            <div className="pt-2 pb-0.5">
              <span className="text-[11px] font-semibold text-slate-500">Tarjetas de ubicación</span>
            </div>

            {matchesQuery('Ceremonia Religiosa') && (
              <button
                type="button"
                onClick={handleAddCeremonyCard}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Church className="w-4 h-4 text-[#8A9A86] shrink-0" />
                  <div className="text-left truncate">
                    <span className="block font-semibold text-slate-800">Ceremonia Religiosa</span>
                    <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">
                      {ceremonyVenue?.name || 'Parroquia Nuestra Señora'}
                    </span>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A2534] shrink-0 ml-1" />
              </button>
            )}

            {matchesQuery('Recepción Fiesta') && (
              <button
                type="button"
                onClick={handleAddReceptionCard}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <PartyPopper className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <div className="text-left truncate">
                    <span className="block font-semibold text-slate-800">Recepción & Fiesta</span>
                    <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">
                      {receptionVenue?.name || 'Hacienda Villa del Sol'}
                    </span>
                  </div>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A2534] shrink-0 ml-1" />
              </button>
            )}

            {allAdditionalVenues.map((venue: any, idx: number) =>
              matchesQuery(venue.name || 'Sede Adicional') ? (
                <button
                  key={venue.id || idx}
                  type="button"
                  onClick={() => handleAddVenueCard(venue)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-white hover:bg-slate-50 rounded-xl border border-slate-200 text-slate-800 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Building2 className="w-4 h-4 text-[#B08D57] shrink-0" />
                    <div className="text-left truncate">
                      <span className="block font-semibold text-slate-800 truncate">{venue.name || 'Sede Adicional'}</span>
                      <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">
                        {venue.type || 'Sede Adicional'} {venue.time ? `· ${venue.time}` : ''}
                      </span>
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A2534] shrink-0 ml-1" />
                </button>
              ) : null
            )}

            {allAdditionalVenues.length === 0 && matchesQuery('Sede Adicional Hotel') && (
              <button
                type="button"
                onClick={() =>
                  handleAddVenueCard({
                    name: 'Hotel & Hospedaje',
                    type: 'Hospedaje / Preparación',
                    address: 'Av. Principal #450',
                    time: '14:00 hrs',
                    googleMapsUrl: '',
                    wazeUrl: ''
                  })
                }
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium bg-slate-50 hover:bg-white rounded-xl border border-dashed border-slate-300 text-slate-600 transition-colors cursor-pointer"
                title="Insertar tarjeta de Sede Adicional"
              >
                <div className="flex items-center gap-2 truncate">
                  <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">Sede Adicional / Hotel</span>
                </div>
                <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            )}

            <div className="pt-2 pb-0.5">
              <span className="text-[11px] font-semibold text-slate-500">Protocolo y widgets</span>
            </div>

            {matchesQuery('Código de Vestimenta') && (
              <button
                type="button"
                onClick={handleAddDressCode}
                className={cardBtnClass}
                title="Insertar Código de Vestimenta"
              >
                <Shirt className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>Código de Vestimenta</span>
              </button>
            )}

            {matchesQuery('Muro de los Deseos') && (
              <button
                type="button"
                onClick={handleAddWishesWall}
                className={cardBtnClass}
                title="Insertar Muro de los Deseos"
              >
                <MessageSquareHeart className="w-4 h-4 text-rose-500 shrink-0" />
                <span>Muro de los Deseos</span>
              </button>
            )}

            {matchesQuery('Frase Nombres Contactos') && (
              <button
                type="button"
                onClick={handleAddCoupleQuoteContacts}
                className={cardBtnClass}
                title="Modificar o agregar Frase, Nombres & Contactos"
              >
                <Quote className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Frase, Nombres & Contactos</span>
              </button>
            )}
          </div>
        );

      case 'select':
        return (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <p className="text-xs font-semibold text-slate-800">Herramienta Seleccionar</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Haz clic en cualquier objeto del lienzo para seleccionarlo, moverlo, redimensionarlo o rotarlo. Mantén Shift para selección múltiple o arrastra sobre el fondo para marcar un área.
              </p>
              {onSelectSelectTool && (
                <button
                  type="button"
                  onClick={onSelectSelectTool}
                  className="w-full py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Enfocar lienzo
                </button>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (activeCategory) {
    return <div className="w-full">{renderSection(activeCategory)}</div>;
  }

  // Fallback full-stack rendering if rendered without activeCategory
  return (
    <div className="w-full flex flex-col space-y-2">
      <button type="button" onClick={() => handleAddText()} className={cardBtnClass}>
        <Type className="w-4 h-4 text-slate-700" />
        <span>Texto</span>
      </button>

      <div className="rounded-xl p-2.5 bg-slate-50 border border-slate-200 space-y-2">
        <div onClick={() => setShapesExpanded(!shapesExpanded)} className="flex items-center justify-between cursor-pointer px-1">
          <div className="flex items-center gap-2">
            <Square className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-semibold text-slate-800">Formas</span>
          </div>
          {shapesExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
        </div>
        {shapesExpanded && renderSection('shapes')}
      </div>

      <div className="rounded-xl p-2.5 bg-slate-50 border border-slate-200 space-y-2">
        <div onClick={() => setContainerShapesExpanded(!containerShapesExpanded)} className="flex items-center justify-between cursor-pointer px-1">
          <div className="flex items-center gap-2">
            <Shapes className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold text-slate-800">Formas Contenedor</span>
          </div>
          {containerShapesExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
        </div>
        {containerShapesExpanded && renderSection('containers')}
      </div>

      <div className="relative">
        <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" onChange={handleImageFileChange} />
        <button type="button" className={cardBtnClass}>
          <ImageIcon className="w-4 h-4 text-slate-700" />
          <span>Imagen</span>
        </button>
      </div>

      <div className="relative">
        <input type="file" accept="image/svg+xml,.svg" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" onChange={handleSvgObjectFileChange} />
        <button type="button" className={cardBtnClass}>
          <Sparkles className="w-4 h-4 text-slate-700" />
          <span>Objeto</span>
        </button>
      </div>

      <button type="button" onClick={handleAddCountdown} className={cardBtnClass}>
        <Clock className="w-4 h-4 text-slate-700" />
        <span>Cuenta Regresiva</span>
      </button>

      <button type="button" onClick={handleAddAudioPlayer} className={cardBtnClass}>
        <Music className="w-4 h-4 text-slate-700" />
        <span>Audio</span>
      </button>

      <button type="button" onClick={handleAddRsvpButton} className={cardBtnClass}>
        <UserCheck className="w-4 h-4 text-emerald-600" />
        <span>Confirmación / RSVP</span>
      </button>

      <button type="button" onClick={handleAddLocationButton} className={cardBtnClass}>
        <MapPin className="w-4 h-4 text-rose-600" />
        <span>Ubicación</span>
      </button>

      <button type="button" onClick={handleAddFallingPetals} className={cardBtnClass}>
        <Flower2 className="w-4 h-4 text-pink-500" />
        <span>Pétalos cayendo</span>
      </button>

      <div className="rounded-xl p-2.5 bg-slate-50 border border-slate-200 space-y-2">
        <div onClick={() => setEventDetailsExpanded(!eventDetailsExpanded)} className="flex items-center justify-between cursor-pointer px-1">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#8A9A86]" />
            <span className="text-xs font-semibold text-slate-800">Detalles del Evento</span>
          </div>
          {eventDetailsExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
        </div>
        {eventDetailsExpanded && renderSection('event-details')}
      </div>

      <div className="rounded-xl p-2.5 bg-slate-50 border border-slate-200 space-y-2">
        <div onClick={() => setLayersExpanded(!layersExpanded)} className="flex items-center justify-between cursor-pointer px-1">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-semibold text-slate-800">Capas</span>
          </div>
          {layersExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
        </div>
        {layersExpanded && (
          <div className="pt-1 max-h-56 overflow-y-auto">
            <LayersPanel isMobile={true} />
          </div>
        )}
      </div>
    </div>
  );
};
