export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 12 characters', test: (p: string) => p.length >= 12 },
  {
    id: 'case',
    label: 'Upper and lower case letters',
    test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { id: 'digit', label: 'At least one number', test: (p: string) => /\d/.test(p) },
  { id: 'symbol', label: 'At least one symbol', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  {
    id: 'email',
    label: 'Does not contain your email name',
    test: (p: string, email: string) => {
      const name = email.split('@')[0]?.toLowerCase() ?? ''
      return p.length > 0 && (name.length < 3 || !p.toLowerCase().includes(name))
    },
  },
]
