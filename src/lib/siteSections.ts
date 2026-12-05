import type { SiteSection } from '../types';

export function validateSiteSections(input: unknown, current: SiteSection[]):
  { ok: true; sections: SiteSection[] } | { ok: false; message: string } {
  if (!Array.isArray(input) || input.length < current.length || input.length > 100) {
    return { ok: false, message: 'Mavjud sayt bo‘limlarini olib tashlab bo‘lmaydi.' };
  }
  const existing = new Map(current.map((section) => [section.id, section]));
  const seen = new Set<string>();
  const seenKeys = new Set<string>();
  const sections: SiteSection[] = [];
  for (const [index, raw] of input.entries()) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, message: 'Bo‘lim formati noto‘g‘ri.' };
    const section = raw as Record<string, unknown>;
    const id = typeof section.id === 'string' ? section.id : '';
    const key = typeof section.key === 'string' ? section.key : '';
    if (!/^[a-z0-9_-]{1,80}$/.test(id) || !/^[a-z0-9_-]{1,40}$/.test(key) || seen.has(id) || seenKeys.has(key)) {
      return { ok: false, message: 'Bo‘lim IDsi yoki kaliti noto‘g‘ri yoki takrorlangan.' };
    }
    seen.add(id);
    seenKeys.add(key);
    const previous = existing.get(id);
    if (previous && previous.key !== key) return { ok: false, message: `${id}: bo‘lim kalitini o‘zgartirib bo‘lmaydi.` };
    if (typeof section.title !== 'string' || section.title.length > 200 ||
        typeof section.subtitle !== 'string' || section.subtitle.length > 600 ||
        typeof section.isVisible !== 'boolean') {
      return { ok: false, message: `${id}: sarlavha, izoh yoki ko‘rinish holati noto‘g‘ri.` };
    }
    if (section.ctaText !== undefined && (typeof section.ctaText !== 'string' || section.ctaText.length > 160)) {
      return { ok: false, message: `${id}: tugma matni juda uzun.` };
    }
    if (section.ctaLink !== undefined && (typeof section.ctaLink !== 'string' ||
        !(/^(https:\/\/|\/(?!\/)|#)/.test(section.ctaLink)) || section.ctaLink.length > 500)) {
      return { ok: false, message: `${id}: tugma havolasi xavfsiz emas.` };
    }
    sections.push({
      ...previous,
      id, key,
      title: section.title.trim(),
      subtitle: section.subtitle.trim(),
      isVisible: section.isVisible,
      orderIndex: index + 1,
      ...(section.ctaText === undefined ? {} : { ctaText: section.ctaText.trim() }),
      ...(section.ctaLink === undefined ? {} : { ctaLink: section.ctaLink }),
      ...(previous ? {} : section.customData && typeof section.customData === 'object' && !Array.isArray(section.customData) ? { customData: section.customData } : {})
    });
  }
  if (current.some((section) => !seen.has(section.id))) {
    return { ok: false, message: 'Mavjud bo‘limlar yetishmayapti. Sahifani yangilab qayta urinib ko‘ring.' };
  }
  return { ok: true, sections };
}
