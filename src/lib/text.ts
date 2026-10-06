/**
 * Metin Biçimlendirme ve Tipografi Yardımcıları
 * 
 * Sorumluluk:
 * 1. Başlık, rozet ve kart metinlerinde "&" ve kısa bağlaçların satır sonlarında
 *    tek başına kalarak alt satıra düşmesini engeller (non-breaking space enjeksiyonu).
 * 2. Tipografik yetim sözcük (widow) oluşumunu önler.
 */

/**
 * Verilen metindeki "&" işaretinin ve kısa Türkçe bağlaçların satır sonunda
 * tek başına asılı kalmasını engellemek için bölünemez boşluk (\u00A0) ekler.
 * 
 * @param text - Biçimlendirilecek metin
 * @returns Bölünemez boşluklarla zenginleştirilmiş metin
 */
export function nbspAmp(text: string | null | undefined): string {
  if (!text) return '';

  return text
    // 0. &amp; varsa normalize et
    .replace(/&amp;/g, '&')
    // 1. " & " -> non-breaking space her iki tarafına ("\u00A0&\u00A0")
    .replace(/\s+&\s+/g, '\u00A0&\u00A0')
    // 2. Cümle / ifade başındaki veya sonundaki "& " ya da " &" durumları
    .replace(/\b&\s+/g, '&\u00A0')
    .replace(/\s+&\b/g, '\u00A0&')
    // 3. Kısa Türkçe bağlaç ve edatlar (ve, ile, de, da, veya, ya) sonrasına non-breaking space
    .replace(/\s+(ve|ile|de|da|veya|ya)\s+/gi, (_match, word) => `\u00A0${word}\u00A0`)
    // 4. Yan yana gelen fazlalık \u00A0 durumlarını düzelt
    .replace(/\u00A0+/g, '\u00A0');
}

/**
 * Güvenli etiket metni kırpıcı (rozet ve etiketlerin tek satırda kalmasını destekler)
 */
export function cleanLabel(text: string | null | undefined): string {
  if (!text) return '';
  return nbspAmp(text.trim());
}

