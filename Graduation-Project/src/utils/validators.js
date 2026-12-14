const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s-]{8,15}$/;

export const validateName = (value) => (value.trim().length < 3 ? 'Enter your full name (at least 3 characters).' : '');
export const validateEmail = (value) => (EMAIL_PATTERN.test(value.trim()) ? '' : 'Enter a valid email address.');
export const validatePhone = (value) => (PHONE_PATTERN.test(value.trim()) ? '' : 'Enter a valid phone number (8–15 digits).');
export const validatePassword = (value) => (value.length < 6 ? 'Password must be at least 6 characters.' : '');

// Drops empty messages so an empty object means "form is valid".
export const cleanErrors = (errors) => Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
