import { copyFile, mkdir } from 'node:fs/promises';

// Publish browser assets only. Never publish the repository root or private data.
await mkdir('dist', { recursive: true });
for (const file of ['index.html', 'app.js', 'green-charts.js', 'stage.js', 'stage.css', 'lesson-draft.js', 'styles.css', 'service-worker.js']) {
  await copyFile(file, 'dist/' + file);
}
