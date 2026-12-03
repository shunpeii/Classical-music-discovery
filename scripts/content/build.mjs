import { buildCatalog } from './catalog.mjs';
try {
  const catalog = buildCatalog();
  console.log(
    `Content generated: ${catalog.eras.length} eras, ${catalog.composers.length} composers, ${catalog.works.length} works`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
