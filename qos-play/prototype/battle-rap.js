// Premium battle rap demo — PLACEHOLDER content only.
// No league, promoter, or battler has agreed to participate; names below are fictional placeholders.
// Creators/leagues keep ownership of their media and pay their own hosting;
// QOS stores only an external asset reference and mints short-lived playback tokens.
export const BATTLE_RAP_DEMO = {
  id: 'battle-rap-demo-matchup-001',
  title: 'Premium Battle Rap Matchup (placeholder demo)',
  type: 'battle-rap', category: 'Battle Rap', rating: 'M',
  tier: 'premium',            // excluded from the $1 standard 24h pass
  priceCents: 100,            // $1 individual matchup purchase
  runtimeSec: 3600, previewSec: 30,
  placeholder: true,
  participants: ['Placeholder Battler A', 'Placeholder Battler B'],
  hosting: { owner: 'creator', provider: 'external', assetRef: 'placeholder-asset-ref', qosPaysHosting: false },
  // Configurable revenue split, applied AFTER processing fees. Default demo: 50/50.
  split: [
    { party: 'creator', pct: 50 },
    { party: 'qos', pct: 50 },
  ],
};

export function validateSplit(split) {
  if (!Array.isArray(split) || !split.length) throw new Error('split required');
  const total = split.reduce((s, x) => s + x.pct, 0);
  if (Math.abs(total - 100) > 1e-9) throw new Error(`split must total 100%, got ${total}`);
  if (split.some(x => x.pct < 0)) throw new Error('split pct cannot be negative');
  return true;
}

// Split the amount remaining after processing fees. Rounding remainder goes to
// the first party so shares always sum exactly to netAfterFeesCents.
export function splitAfterFees(priceCents, { pct = 0, fixedCents = 0 } = {}, split = BATTLE_RAP_DEMO.split) {
  validateSplit(split);
  const feeCents = Math.round(priceCents * pct) + fixedCents;
  const netAfterFeesCents = priceCents - feeCents;
  let allocated = 0;
  const shares = split.map((x, i) => {
    const cents = i === split.length - 1
      ? netAfterFeesCents - allocated
      : Math.round(netAfterFeesCents * x.pct / 100);
    allocated += cents;
    return { party: x.party, pct: x.pct, cents };
  });
  return { priceCents, feeCents, netAfterFeesCents, shares };
}
