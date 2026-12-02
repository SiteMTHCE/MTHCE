import type {LangCode, LocalizedText} from '../types/site';

export function normalizeWhatsAppDigits(rawNumber: string): string {
  return rawNumber.replace(/[^0-9]/g, '');
}

export function buildWhatsAppUrl(
  rawNumber: string,
  defaultMessage: LocalizedText | string,
  lang: LangCode,
  customMessage?: string,
): string {
  const digits = normalizeWhatsAppDigits(rawNumber);
  const messageText =
    customMessage?.trim() ||
    (typeof defaultMessage === 'string'
      ? defaultMessage
      : defaultMessage[lang] || defaultMessage.en);
  return `https://wa.me/${digits}?text=${encodeURIComponent(messageText)}`;
}
