const SANDBOX_REGISTRY = new Map();

export function registerSandbox(projectId, builder) {
  SANDBOX_REGISTRY.set(projectId, builder);
}

export function hasSandboxDemo(projectId) {
  return SANDBOX_REGISTRY.has(projectId);
}

export function renderSandboxDemo(projectId, lang = 'en') {
  const builder = SANDBOX_REGISTRY.get(projectId);
  if (!builder) return '';
  return builder.render(lang === 'tr');
}

export function bindSandboxDemo(container, projectId, lang = 'en') {
  const builder = SANDBOX_REGISTRY.get(projectId);
  if (!container || !builder?.bind) return;
  builder.bind(container, lang === 'tr');
}
