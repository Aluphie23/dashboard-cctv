// Runs once per server start: checks every camera's stream on a timer.
export async function register() {
  const seconds = Number(process.env.STATUS_CHECK_INTERVAL_SECONDS ?? 0);
  if (process.env.NEXT_RUNTIME !== 'nodejs' || !(seconds > 0)) return;

  // Dev reloads can call register again; keep a single timer.
  const g = globalThis as { cameraCheckTimer?: NodeJS.Timeout };
  if (g.cameraCheckTimer) return;

  const { checkAllCameras } = await import('@/lib/check-all-cameras');
  let running = false;
  // shortcut: every server process runs its own timer; fine for one process, move to a single scheduler when running several.
  g.cameraCheckTimer = setInterval(async () => {
    if (running) return; // a slow round is still going
    running = true;
    try {
      const { checked, changed } = await checkAllCameras();
      if (changed) console.log(`Cek status otomatis: ${changed} dari ${checked} kamera berubah`);
    } catch (error) {
      console.error('Cek status otomatis gagal:', error);
    } finally {
      running = false;
    }
  }, seconds * 1000);
}
