export type ConflictStrategy = 'last-write-wins' | 'server-wins' | 'local-wins';

const CONFLICT_STRATEGY: ConflictStrategy = 'last-write-wins';

export function resolveConflict(
  localPayload:  Record<string, unknown>,
  serverPayload: Record<string, unknown> | undefined,
  strategy: ConflictStrategy = CONFLICT_STRATEGY,
): Record<string, unknown> {
  switch (strategy) {
    case 'last-write-wins': return { ...serverPayload, ...localPayload };
    case 'server-wins':     return serverPayload ?? localPayload;
    case 'local-wins':      return localPayload;
  }
}

export function isConflictError(status: number): boolean {
  return status === 409;
}

export function buildConflictMessage(actionType: string): string {
  const labels: Record<string, string> = {
    attendance:    'un pointage',
    photo:         'une photo',
    incident:      'un incident',
    close_journal: 'la clôture du journal',
    material:      'un matériau',
  };
  return `Conflit sur ${labels[actionType] ?? 'une action'} — version locale conservée.`;
}
