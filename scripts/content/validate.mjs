import { readCatalog } from './catalog.mjs';
try {
  readCatalog();
  console.log('Content validation passed');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
