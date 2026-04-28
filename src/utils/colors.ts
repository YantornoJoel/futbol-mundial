export const GROUP_COLORS: Record<string, string> = {
  'Grupo A': '#ec4899',
  'Grupo B': '#3b82f6',
  'Grupo C': '#ef4444',
  'Grupo D': '#10b981',
  'Grupo E': '#a855f7',
  'Grupo F': '#f97316',
  'Grupo G': '#06b6d4',
  'Grupo H': '#eab308',
  'Grupo I': '#14b8a6',
  'Grupo J': '#6366f1',
  'Grupo K': '#84cc16',
  'Grupo L': '#f43f5e',
  '16avos de final': '#22d3ee',
  'Octavos de final': '#a78bfa',
  'Cuartos de final': '#f59e0b',
  'Semifinal': '#fb7185',
  'Tercer puesto': '#94a3b8',
  'Final': '#f59e0b',
};

export function groupColor(group: string): string {
  return GROUP_COLORS[group] ?? '#10b981';
}
