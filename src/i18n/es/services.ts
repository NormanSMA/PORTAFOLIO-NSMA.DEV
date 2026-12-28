export const services = {
  heading: 'Qué hago',
  title: 'Servicios',
  subtitle: 'De los requisitos al sistema en producción.',
  automation: {
    title: 'Automatización RPA y datos',
    description:
      'Bots en UiPath (REFramework) para lectura de PDFs y validaciones, sobre PostgreSQL, SQL Server o MySQL con reportes en Excel y Metabase.',
  },
  systems: {
    title: 'Sistemas y aplicaciones web',
    description:
      'Plataformas internas (cotizaciones, órdenes, inventario, auditoría) y sitios bilingües con React, Next.js, Astro y Laravel.',
  },
  cloud: {
    title: 'Cloud, contenedores y operación',
    description:
      'Entornos Docker Compose, despliegue en AWS (Lightsail, S3) y Vercel, dominios, DNS, SSL y soporte continuo.',
  },
} as const;
