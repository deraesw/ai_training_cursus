import { fileURLToPath } from 'node:url';
import { validateLessons } from './lessons.js';

const directory = fileURLToPath(new URL('../content/lessons/', import.meta.url));
try {
  const { lessons, diagnostics } = await validateLessons(directory);
  for (const { filename, line, severity, message } of diagnostics) {
    const location = line ? `${filename}:${line}` : filename;
    console.error(`${location}: ${severity}: ${message}`);
  }
  const errors = diagnostics.filter(issue => issue.severity === 'error').length;
  console.log(`Lessons: ${lessons.length}, warnings: ${diagnostics.length - errors}, errors: ${errors}`);
  if (errors) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
