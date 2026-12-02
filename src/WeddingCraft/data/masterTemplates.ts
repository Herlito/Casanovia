import { TemplateItem } from '../store/useEditorStore';

/**
 * Built-in hardcoded master templates have been removed so only user/hosting templates appear.
 */
export const RESTORED_MASTER_TEMPLATES: TemplateItem[] = [];

export const REMOVED_LEGACY_TEMPLATE_IDS: readonly string[] = [
  'template-zenaida-ronny',
  'template-sofia-alejandro',
  'template-valentina-mateo',
  'template-erika-yemar',
  'template-luciana-mateo',
  'template-minimal-rose'
];

const REMOVED_LEGACY_TEMPLATE_ID_SET = new Set<string>(REMOVED_LEGACY_TEMPLATE_IDS);

const REMOVED_LEGACY_BASE_NAMES: readonly string[] = [
  'erika & yemar',
  'boda erika & yemar',
  'boda luciana & mateo',
  'boda zenaida & ronny',
  'boda sofia & alejandro',
  'boda valentina & mateo',
  'romance sunset & oro rosa'
];

function normalizeTemplateMatchText(value?: string): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function isRemovedLegacyTemplate(
  itemOrId: string | { id?: string; name?: string } | null | undefined
): boolean {
  if (!itemOrId) return false;
  if (typeof itemOrId === 'string') {
    return REMOVED_LEGACY_TEMPLATE_ID_SET.has(itemOrId.trim());
  }
  const id = String(itemOrId.id || '').trim();
  if (id && REMOVED_LEGACY_TEMPLATE_ID_SET.has(id)) {
    return true;
  }
  const normName = normalizeTemplateMatchText(itemOrId.name);
  if (!normName) return false;
  for (const base of REMOVED_LEGACY_BASE_NAMES) {
    if (normName === base) return true;
    if (normName.startsWith(`${base} (`) && !normName.endsWith('(copia)')) {
      return true;
    }
  }
  return false;
}

