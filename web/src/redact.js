// Removes personal identifiers BEFORE any text leaves the device or is saved:
// names after titles / "my name is", phone numbers, Aadhaar-like and other long ID numbers.
// Dose numbers (e.g. 500) and dates are kept because they are short.

const AFTER_DR_KEEP = new Set(['said', 'says', 'told', 'asked', 'will', 'is', 'has', 'gave', 'sir', 'madam', 'ma\'am',
  'saab', 'sahab', 'and', 'also', 'wants', 'wrote', 'prescribed']);

export function redact(text) {
  if (!text) return '';
  let s = text;
  // Phone numbers: +91 98765 43210, 9876543210, 044-2345-6789
  s = s.replace(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, '[phone]');
  s = s.replace(/\b0\d{2,4}[\s-]\d{3,4}[\s-]?\d{3,4}\b/g, '[phone]');
  // Aadhaar (4-4-4) and any other run of 8+ digits
  s = s.replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, '[id]');
  s = s.replace(/\d{8,}/g, '[id]');
  // Labelled IDs: "UHID 12345", "patient id A12345", "registration number 4567"
  s = s.replace(/\b(uhid|mrn|op number|ip number|patient id|id number|registration number|reg no|card number)\s*(?:is|:|-)?\s*[a-z0-9-]+/gi, '$1 [id]');
  // Names after "my name is" / Tamil / Hindi equivalents (up to 2 words)
  s = s.replace(/\b(my name is|i am called|name is)\s+([A-Za-z]+)(\s+[A-Z][a-z]+)?/gi, '$1 [name]');
  s = s.replace(/(என் பெயர்|என்னோட பேரு|என் பேர்)\s+\S+/g, '$1 [name]');
  s = s.replace(/(मेरा नाम)\s+\S+(\s+है)?/g, '$1 [name]$2');
  // Titles: Mr./Mrs./Ms./Shri/Smt + name
  s = s.replace(/\b(mr|mrs|ms|miss|shri|smt|sri|thiru|thirumathi)\.?\s+[A-Za-z]+/gi, '[name]');
  // Dr. X  -> Doctor   (spoken "doctor X" only when X is Capitalised, to avoid eating "doctor said")
  s = s.replace(/\bdr\.?\s+([A-Za-z]+)/gi, (m, w) => (AFTER_DR_KEEP.has(w.toLowerCase()) ? m : 'Doctor'));
  s = s.replace(/\b[Dd]octor\s+([A-Z][a-z]+)/g, (m, w) => (AFTER_DR_KEEP.has(w.toLowerCase()) ? m : 'Doctor'));
  return s;
}
