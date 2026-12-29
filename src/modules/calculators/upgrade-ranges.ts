import { events } from '@/modules/events';
import { UpgradeEventPoints, UpgradeMaterial, UpgradeRange, UpgradeResult } from '@/types';

export interface UpgradeLevel {
  id: string;
  materials: UpgradeMaterial[];
  powerTotal: number;
  score: number;
}

const SVS_EVENT_ID = 'svs-state-of-power';

type ScoreEventKey = Exclude<keyof UpgradeEventPoints, 'svs'>;

const EVENT_IDS: Record<ScoreEventKey, string> = {
  allianceShowdown: 'alliance-showdown',
  kingOfIcefield: 'king-of-icefield',
  hallOfChief: 'hall-of-chief',
};

function pointsPerScore(rowPattern: RegExp): Record<ScoreEventKey, number> {
  const result = {} as Record<ScoreEventKey, number>;
  (Object.keys(EVENT_IDS) as ScoreEventKey[]).forEach((key) => {
    result[key] = events()
      .find(EVENT_IDS[key])!
      .days!.flatMap((day) => day.scoring)
      .find((row) => rowPattern.test(row.action))!.points;
  });
  return result;
}

function svsPointsPerItem(): Map<string, number> {
  const rows = events()
    .find(SVS_EVENT_ID)!
    .days!.flatMap((day) => day.scoring)
    .filter((row) => row.itemId !== undefined);
  return new Map(rows.map((row) => [row.itemId!, row.points / (row.quantity ?? 1)]));
}

function svsPoints(materials: UpgradeMaterial[]): number {
  const perItem = svsPointsPerItem();
  return Math.round(materials.reduce((sum, m) => sum + m.amount * perItem.get(m.itemId)!, 0));
}

function addMaterials(lists: UpgradeMaterial[][]): UpgradeMaterial[] {
  const totals = new Map<string, number>();
  lists.flat().forEach((m) => totals.set(m.itemId, (totals.get(m.itemId) ?? 0) + m.amount));
  return [...totals].map(([itemId, amount]) => ({ itemId, amount }));
}

function indexOfLevel(levels: UpgradeLevel[], id: string, label: string): number {
  const index = levels.findIndex((l) => l.id === id);
  if (index === -1) throw new Error(`Unknown ${label} level: ${id}`);
  return index;
}

/**
 * Adds up the upgrade steps of every range. The steps of a range are the levels after `from` up to
 * and including `to`.
 *
 * @param label Name of the kind of piece in error messages.
 * @param scoreRowPattern Matches the scoring row of each event that pays points for this score. SvS
 *   is the exception. It pays points for each material used, so it does not use this pattern.
 * @throws Error when a range names a level that does not exist.
 * @throws RangeError when a range goes down.
 */
export function upgradeRanges(
  levels: UpgradeLevel[],
  ranges: UpgradeRange[],
  label: string,
  scoreRowPattern: RegExp,
): UpgradeResult {
  const steps: UpgradeLevel[] = [];
  let power = 0;
  ranges.forEach((range) => {
    const from = range.from === null ? -1 : indexOfLevel(levels, range.from, label);
    const to = indexOfLevel(levels, range.to, label);
    if (to < from) {
      throw new RangeError(`A ${label} range must not go down: ${range.from} to ${range.to}`);
    }
    steps.push(...levels.slice(from + 1, to + 1));
    power += to === from ? 0 : levels[to].powerTotal - (from === -1 ? 0 : levels[from].powerTotal);
  });
  const score = steps.reduce((sum, l) => sum + l.score, 0);
  const perScore = pointsPerScore(scoreRowPattern);
  const materials = addMaterials(steps.map((l) => l.materials));
  return {
    steps: steps.length,
    materials,
    score,
    power,
    eventPoints: {
      svs: svsPoints(materials),
      allianceShowdown: score * perScore.allianceShowdown,
      kingOfIcefield: score * perScore.kingOfIcefield,
      hallOfChief: score * perScore.hallOfChief,
    },
  };
}
