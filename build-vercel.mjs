import { copyFile, mkdir, rm } from 'node:fs/promises';

// Publish browser assets only. Never publish the repository root or private data.
await mkdir('dist', { recursive: true });
// An incremental build may still contain retired views.
for (const old of ['stage.css', 'stage.js', 'visit.css', 'visit.js']) await rm('dist/' + old, { force:true });
for (const file of ['index.html', 'app.js', 'recall.js','recall-source.js','last-lesson.js','notebook.js','notebook-tutor.js','notebook.css','student-voice.js','catchup.js', 'catchup.css', 'walkthrough.js', 'walkthrough.css', 'word-hunt.js', 'default-lessons.js', 'lesson-journal.js', 'lesson-store.js', 'journal.css','lesson-planner.js','planner-data.js','plan-material.js','plan-rules.js','plan-suggestions.js','plan-editor.js','plan-editor.css','planner.css','chat-policy.js','chat-monitor.js','chat-monitor.css','student-chat.css', 'garden.js', 'garden-profile.js', 'sprout-art.js', 'studio.css','woodland.css','insights.js', 'sprout-art.css', 'forest.svg', 'classroom.js','mystery.js','mystery-art.js','canopy.js', 'green-charts.js', 'lesson-draft.js', 'coaching.js', 'styles.css', 'service-worker.js']) {
  await copyFile(file, 'dist/' + file);
}
