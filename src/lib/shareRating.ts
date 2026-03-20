import type { Diagnostics, RatingResult } from './elo';
import type { ConfusionMatrix, ThinkingTraceAnalysis } from './confusion-matrix';

/** Pick the most dramatic roast line from available diagnostics */
export function pickRoastLine(opts: {
  diagnostics: Diagnostics | null;
  confusion: ConfusionMatrix | null;
  thinking: ThinkingTraceAnalysis | null;
  rating: RatingResult;
}): string {
  const { diagnostics, confusion, thinking, rating } = opts;
  const candidates: { text: string; score: number }[] = [];

  // From confusion matrix — pattern mix-ups
  if (confusion && confusion.topConfusions.length > 0) {
    const top = confusion.topConfusions[0];
    if (top.count >= 2) {
      const rate = Math.round((top.count / confusion.total) * 100);
      candidates.push({
        text: `You confuse ${top.guessed} with ${top.actual} ${rate > 0 ? rate + '% of the time' : top.count + 'x in a row'}`,
        score: top.count * 10 + rate,
      });
    }
  }

  // From elo leaks — failure modes costing elo
  if (diagnostics?.primaryLeak) {
    const leak = diagnostics.primaryLeak;
    if (leak.totalEloLost >= 10) {
      candidates.push({
        text: `${leak.mode} costs you ${Math.round(leak.totalEloLost)} Elo`,
        score: leak.totalEloLost,
      });
    }
  }

  // From thinking traces — rush rate / planning
  if (thinking) {
    if (thinking.aggregate.rushRate >= 50) {
      candidates.push({
        text: `You skip planning on ${thinking.aggregate.rushRate}% of problems`,
        score: thinking.aggregate.rushRate,
      });
    }
    if (thinking.aggregate.pseudocodeRate === 0 && thinking.aggregate.planningRate < 20) {
      candidates.push({
        text: 'You dive into code without thinking every single time',
        score: 80,
      });
    }
  }

  // From blind spots
  if (confusion?.blindSpots && confusion.blindSpots.length > 0) {
    const bs = confusion.blindSpots[0];
    const missRate = Math.round(bs.missRate * 100);
    if (missRate >= 50) {
      candidates.push({
        text: `You miss ${bs.actual} ${missRate}% of the time`,
        score: missRate,
      });
    }
  }

  // Low pattern accuracy
  if (rating.patternAccuracy < 40 && rating.totalAttempts >= 5) {
    candidates.push({
      text: `You misidentify the pattern on ${100 - rating.patternAccuracy}% of problems`,
      score: 100 - rating.patternAccuracy,
    });
  }

  // Pick the most dramatic
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.text || '';
}

/** Generate a shareable rating card as a canvas image */
export async function generateRatingCard(opts: {
  rating: number;
  percentile: string;
  ratedProblems: number;
  solveRate: number;
  patternAccuracy: number;
  independenceRate: number;
  roastLine: string;
}): Promise<HTMLCanvasElement> {
  const { rating, percentile, ratedProblems, solveRate, patternAccuracy, independenceRate, roastLine } = opts;
  const W = 1200;
  const H = 630;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, W, H);

  // Subtle border
  ctx.strokeStyle = 'rgba(240, 246, 252, 0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // RECURSE logo — top left
  ctx.fillStyle = '#388bfd';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '4px';
  ctx.textAlign = 'left';
  ctx.fillText('RECURSE', 60, 60);

  // Giant rating number — center
  ctx.fillStyle = '#f0f6fc';
  ctx.font = '700 140px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'center';
  ctx.fillText(rating.toLocaleString(), W / 2, 270);

  // Percentile — below rating
  ctx.fillStyle = '#388bfd';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '0px';
  ctx.fillText(percentile, W / 2, 320);

  // Rating bar (800 to 2400)
  const barY = 360;
  const barW = 500;
  const barH = 6;
  const barX = (W - barW) / 2;

  // Track
  ctx.fillStyle = '#21262d';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 3);
  ctx.fill();

  // Fill
  const pct = Math.min(1, Math.max(0, (rating - 800) / (2400 - 800)));
  ctx.fillStyle = '#388bfd';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * pct, barH, 3);
  ctx.fill();

  // Bar labels
  ctx.fillStyle = '#484f58';
  ctx.font = '400 12px Inter, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('800', barX, barY + 24);
  ctx.textAlign = 'right';
  ctx.fillText('2400', barX + barW, barY + 24);

  // Stats row
  ctx.fillStyle = '#8b949e';
  ctx.font = '400 18px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '0px';
  ctx.fillText(
    `${ratedProblems} problems  |  ${solveRate}% solve  |  ${patternAccuracy}% pattern acc  |  ${independenceRate}% independent`,
    W / 2,
    430,
  );

  // Roast line — the hook
  if (roastLine) {
    ctx.fillStyle = '#f0f6fc';
    ctx.font = 'italic 500 20px Inter, system-ui, sans-serif';
    ctx.fillText(`"${roastLine}"`, W / 2, 490);
  }

  // Footer
  ctx.fillStyle = '#484f58';
  ctx.font = '400 16px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('get yours \u2192 recurse-nine.vercel.app', W / 2, H - 40);

  return canvas;
}

export async function copyRatingImage(canvas: HTMLCanvasElement): Promise<boolean> {
  try {
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Failed to create blob'))), 'image/png');
    });
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ]);
    return true;
  } catch {
    return false;
  }
}

export function downloadRatingImage(canvas: HTMLCanvasElement): void {
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `recurse-rating-${Date.now()}.png`;
  a.click();
}
