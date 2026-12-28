export const process = {
  title: 'Process',
  steps: {
    discovery: {
      title: 'Discovery',
      description: 'Map the current workflow, spot bottlenecks, and define rules before building.',
    },
    strategy: {
      title: 'Architecture',
      description: 'Model the data and choose the right stack (web, cloud, or RPA) for each integration.',
    },
    build: {
      title: 'Build',
      description: 'Iterate under Scrum with acceptance testing and explicit error handling.',
    },
    optimize: {
      title: 'Deployment',
      description: 'Ship with domain, SSL, or Docker leaving audit logs, metrics, and docs.',
    },
  },
} as const;
