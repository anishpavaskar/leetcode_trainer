/** Generate a shareable rating card as a canvas image */
export async function generateRatingCard(opts: {
  rating: number;
  percentile: string;
  ratedProblems: number;
  sessionCount: number;
  confidence?: string;
  solveRate?: number;
}): Promise<HTMLCanvasElement> {
  const { rating, percentile, ratedProblems, sessionCount, confidence, solveRate } = opts;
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

  // RECURSE logo
  ctx.fillStyle = '#388bfd';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '3px';
  ctx.textAlign = 'center';
  ctx.fillText('RECURSE', W / 2, 80);

  // Giant rating number
  ctx.fillStyle = '#388bfd';
  ctx.font = '700 120px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '0px';
  ctx.fillText(rating.toLocaleString(), W / 2, 280);

  // Subtitle
  ctx.fillStyle = '#8b949e';
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText(`ESTIMATED RATING  —  ${percentile.toUpperCase()}`, W / 2, 330);

  // Stats line
  ctx.fillStyle = '#484f58';
  ctx.font = '400 18px Inter, system-ui, sans-serif';
  ctx.letterSpacing = '0px';
  ctx.fillText(
    `Based on ${ratedProblems} problem${ratedProblems !== 1 ? 's' : ''} across ${sessionCount} session${sessionCount !== 1 ? 's' : ''}`,
    W / 2,
    400,
  );

  // Rating bar (800 to 2400)
  const barY = 460;
  const barW = 600;
  const barH = 8;
  const barX = (W - barW) / 2;

  // Track
  ctx.fillStyle = '#21262d';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 4);
  ctx.fill();

  // Fill
  const pct = Math.min(1, Math.max(0, (rating - 800) / (2400 - 800)));
  ctx.fillStyle = '#388bfd';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * pct, barH, 4);
  ctx.fill();

  // Bar labels
  ctx.fillStyle = '#484f58';
  ctx.font = '400 13px Inter, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('800', barX, barY + 30);
  ctx.textAlign = 'right';
  ctx.fillText('2400', barX + barW, barY + 30);

  // Confidence + solve rate line
  if (confidence || solveRate !== undefined) {
    ctx.fillStyle = '#484f58';
    ctx.font = '400 16px Inter, system-ui, sans-serif';
    ctx.letterSpacing = '0px';
    ctx.textAlign = 'center';
    const parts: string[] = [];
    if (confidence) parts.push(`Confidence: ${confidence.charAt(0).toUpperCase() + confidence.slice(1)}`);
    if (solveRate !== undefined) parts.push(`Solve Rate: ${solveRate}%`);
    ctx.fillText(parts.join('  ·  '), W / 2, 440);
  }

  // Footer
  ctx.fillStyle = '#484f58';
  ctx.font = '400 16px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('recurse-nine.vercel.app', W / 2, H - 40);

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
