export const countryCodes = [
  { code: '+91', label: 'India +91', digits: 10 },
  { code: '+1', label: 'USA/Canada +1', digits: 10 },
  { code: '+44', label: 'UK +44', digits: 10 },
  { code: '+971', label: 'UAE +971', digits: 9 },
  { code: '+61', label: 'Australia +61', digits: 9 },
];

export const countWords = (text) =>
  text.trim().split(/\s+/).filter(Boolean).length;

// Har function: galti ho to message (text) lautata hai, sahi ho to '' (khali)
export function validateName(value) {
  const name = value.trim();
  if (name.length < 2) return 'Name must be at least 2 characters.';
  if (name.length > 50) return 'Name can be at most 50 characters.';
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(name)) {
    return 'Name can have only letters, spaces, dot, apostrophe and hyphen.';
  }
  return '';
}

export function validatePhone(countryCode, number) {
  const country = countryCodes.find((c) => c.code === countryCode);
  if (!/^[0-9]+$/.test(number)) return 'Phone number should have digits only.';
  if (number.length !== country.digits) {
    return `Phone number for ${country.label} must be ${country.digits} digits.`;
  }
  if (countryCode === '+91' && !/^[6-9]/.test(number)) {
    return 'Indian mobile number should start with 6, 7, 8 or 9.';
  }
  return '';
}

export function validateText(
  value,
  { label, minChars = 0, minWords = 0, maxChars, required = true }
) {
  const text = value.trim();
  if (!text) return required ? `${label} is required.` : '';
  if (text.length < minChars) {
    return `${label} must be at least ${minChars} characters.`;
  }
  if (minWords && countWords(text) < minWords) {
    return `${label} must have at least ${minWords} words.`;
  }
  if (text.length > maxChars) {
    return `${label} can be at most ${maxChars} characters.`;
  }
  return '';
}