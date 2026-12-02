export interface FontOption {
  name: string;
  family: string;
  category: 'script' | 'serif' | 'sans-serif';
  weights?: number[];
}

export const FONT_CATALOG: FontOption[] = [
  { name: 'Great Vibes', family: 'Great Vibes', category: 'script', weights: [400] },
  { name: 'Dancing Script', family: 'Dancing Script', category: 'script', weights: [400, 700] },
  { name: 'Parisienne', family: 'Parisienne', category: 'script', weights: [400] },
  { name: 'Satisfy', family: 'Satisfy', category: 'script', weights: [400] },
  { name: 'Tangerine', family: 'Tangerine', category: 'script', weights: [400, 700] },
  { name: 'Alex Brush', family: 'Alex Brush', category: 'script', weights: [400] },
  { name: 'Playfair Display', family: 'Playfair Display', category: 'serif', weights: [400, 600, 700] },
  { name: 'Montserrat', family: 'Montserrat', category: 'sans-serif', weights: [300, 400, 600, 700] },
  { name: 'Abel', family: 'Abel', category: 'sans-serif', weights: [400] },
  { name: 'Cinzel', family: 'Cinzel', category: 'serif', weights: [400, 600, 700] },
  { name: 'Cormorant Garamond', family: 'Cormorant Garamond', category: 'serif', weights: [400, 600, 700] },
  { name: 'Inter', family: 'Inter', category: 'sans-serif', weights: [300, 400, 600, 700] },
  { name: 'Marck Script', family: 'Marck Script', category: 'script', weights: [400] },
  { name: 'Pinyon Script', family: 'Pinyon Script', category: 'script', weights: [400] },
  { name: 'Sacramento', family: 'Sacramento', category: 'script', weights: [400] },
  { name: 'Allura', family: 'Allura', category: 'script', weights: [400] },
  { name: 'Italianno', family: 'Italianno', category: 'script', weights: [400] },
  { name: 'Ruthie', family: 'Ruthie', category: 'script', weights: [400] },
];

