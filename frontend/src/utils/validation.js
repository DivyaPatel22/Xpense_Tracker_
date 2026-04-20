export const validationRules = {
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Enter a valid email',
    },
  },
  password: {
    required: 'Password is required',
    minLength: {
      value: 8,
      message: 'Minimum 8 characters',
    },
  },
};