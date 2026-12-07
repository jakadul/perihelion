/**
 * Expedition Guild Commissions & Wonder Trail progression.
 * Rewards pushing past Ring 4 (The Light Line) and returning home before Day 40.
 */

export function createCommissions() {
  return [
    { id: 'c1', title: 'Chart 2 Outer-Ring Worlds (R4+)', target: 2, progress: 1, reward: 600, done: false },
    { id: 'c2', title: 'Execute 2 Sunlit Slingshots', target: 2, progress: 1, reward: 500, done: false },
    { id: 'c3', title: 'Drill 1 Surface Relic Before Eclipse', target: 1, progress: 0, reward: 750, done: false },
  ];
}

export function updateCommissions(commissions, eventType) {
  let completed = null;
  for (const c of commissions) {
    if (c.done) continue;
    if (eventType === 'outer_world' && c.id === 'c1') c.progress++;
    if (eventType === 'slingshot' && c.id === 'c2') c.progress++;
    if (eventType === 'rover_drill' && c.id === 'c3') c.progress++;
    if (c.progress >= c.target) {
      c.done = true;
      completed = c;
    }
  }
  return completed;
}
