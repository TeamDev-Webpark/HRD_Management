const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

/**
 * Formats the current date (optionally shifted by yearsOffset) in Thai Buddhist Era format, e.g. "1 ธ.ค. 2569".
 */
export function formatCurrentThaiDate(yearsOffset = 0): string {
  const now = new Date();
  return `${now.getDate()} ${THAI_MONTHS[now.getMonth()]} ${now.getFullYear() + 543 + yearsOffset}`;
}
