module.exports = {
  types: [
    { value: 'feat', name: 'feat:     Nueva funcionalidad para el usuario' },
    { value: 'fix', name: 'fix:      Corrección de un error' },
    { value: 'docs', name: 'docs:     Cambios solo en documentación' },
    { value: 'style', name: 'style:    Formato, espacios, punto y coma, etc. (sin cambios de lógica)' },
    { value: 'refactor', name: 'refactor: Cambio de código que no corrige un bug ni agrega funcionalidad' },
    { value: 'perf', name: 'perf:     Cambio de código que mejora el rendimiento' },
    { value: 'test', name: 'test:     Se agregan o corrigen pruebas' },
    { value: 'build', name: 'build:    Cambios en el sistema de build o dependencias externas' },
    { value: 'ci', name: 'ci:       Cambios en configuración/scripts de integración continua' },
    { value: 'chore', name: 'chore:    Otros cambios que no modifican src ni archivos de test' },
    { value: 'revert', name: 'revert:   Revierte un commit anterior' },
  ],

  // Scopes fijos = módulos del proyecto (definidos con RoiBan)
  scopes: [
    { name: 'auth' },
    { name: 'usuarios' },
    { name: 'clientes' },
    { name: 'expedientes' },
    { name: 'documentos' },
    { name: 'jurisprudencia' },
    { name: 'ia' },
    { name: 'reportes' },
    { name: 'ui' },
  ],

  // No se permite escribir un scope libre: debe elegirse de la lista de arriba
  allowCustomScopes: false,
  allowBreakingChanges: ['feat', 'fix'],

  // Mensajes del wizard interactivo (en español)
  messages: {
    type: 'Selecciona el tipo de cambio que estás commiteando:',
    scope: 'Selecciona el módulo/ámbito afectado (scope):',
    customScope: 'Indica el scope del cambio:',
    subject: 'Escribe una descripción corta e imperativa del cambio:\n',
    body: 'Escribe una descripción más detallada del cambio (opcional). Usa "|" para saltos de línea:\n',
    breaking: 'Lista los BREAKING CHANGES (opcional):\n',
    footer: '¿Este commit cierra algún issue? Ej: PENALMIND-123 (opcional):\n',
    confirmCommit: '¿Confirmas el commit con el mensaje anterior?',
  },

  subjectLimit: 100,
  breaklineChar: '|',
  skipQuestions: ['footer'],
};
