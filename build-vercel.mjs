import { copyFile, mkdir, rm } from 'node:fs/promises';

// Publish browser assets only. Never publish the repository root or private data.
await mkdir('dist', { recursive: true });
// An incremental build may still contain the retired standalone view.
for (const old of ['stage.css', 'stage.js']) await rm('dist/' + old, { force:true });
for (const file of ['index.html', 'app.js', 'default-lessons.js', 'lesson-journal.js', 'lesson-store.js', 'journal.css','lesson-planner.js','planner-data.js','plan-material.js','plan-rules.js','plan-suggestions.js','plan-editor.js','plan-editor.css','planner.css','chat-policy.js','chat-monitor.js','chat-monitor.css','student-chat.css','visit.js','visit.css', 'garden.js', 'garden-profile.js', 'sprout-art.js', 'studio.css','woodland.css','insights.js', 'sprout-art.css', 'forest.svg', 'classroom.js','mystery.js','mystery-art.js','canopy.js', 'green-charts.js', 'lesson-draft.js', 'coaching.js', 'styles.css', 'service-worker.js']) {
  await copyFile(file, 'dist/' + file);
}
