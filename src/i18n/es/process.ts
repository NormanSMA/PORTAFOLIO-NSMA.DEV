export const process = {
  title: 'Proceso',
  steps: {
    discovery: {
      title: 'Descubrimiento',
      description: 'Mapeo el flujo actual, detecto cuellos de botella y defino reglas antes de construir.',
    },
    strategy: {
      title: 'Arquitectura',
      description: 'Modelo los datos y defino el stack (web, cloud o RPA) para cada integración.',
    },
    build: {
      title: 'Construcción',
      description: 'Desarrollo por etapas bajo Scrum con pruebas y manejo explícito de errores.',
    },
    optimize: {
      title: 'Despliegue',
      description: 'Publico con dominio, SSL o Docker dejando bitácoras, métricas y documentación.',
    },
  },
} as const;
