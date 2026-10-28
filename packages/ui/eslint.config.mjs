import tseslint from 'typescript-eslint';

export default tseslint.config(...tseslint.configs.recommended, {
  rules: {
    // El sistema de diseño no admite colores fijos fuera de tokens.css.
    'no-restricted-syntax': [
      'error',
      {
        selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
        message: 'Usa un token var(--pm-…) en lugar de un color hexadecimal fijo.',
      },
    ],
  },
});
