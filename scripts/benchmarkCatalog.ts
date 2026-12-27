import { readFileSync } from 'node:fs';
import { comparePackageSnapshots } from '../src/data/catalogBenchmark';
import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';
import { directoryCoverage } from '../src/data/sourceCategoryCoverage';

const args = process.argv.slice(2);
function output(value: unknown) {
  console.log(JSON.stringify(value, null, 2));
}
try {
  if (args.length === 0) {
    output({
      status: 'no-comparable-snapshots',
      observedBrowseOnlyRows: OBSERVED_CATALOG_ADDITIONS.length,
      observedBrowseOnlyRowsBySource: Object.fromEntries(['darooyab', 'darukade', 'photo', 'manufacturer'].map(
        source => [source, OBSERVED_CATALOG_ADDITIONS.filter(row => row.source === source).length],
      )),
      localDirectoryCoverage: { darooyab: directoryCoverage('darooyab'), darukade: directoryCoverage('darukade') },
      note: 'Reference rows and menu counts are not verified nationwide or competitor package totals.',
    });
  } else {
    const showDiff = args.length === 4 && args[3] === '--diff';
    if ((args.length !== 3 && !showDiff) || args.slice(0, 3).some(path => path.startsWith('--'))) {
      throw new Error('Pass three JSON files: pharmaai, darooyab, darukade, optionally followed by --diff.');
    }
    const result = comparePackageSnapshots(args.slice(0, 3).map(path => JSON.parse(readFileSync(path, 'utf8'))), showDiff);
    output(result);
    if (result.status !== 'comparable') process.exitCode = 2;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Invalid snapshot');
  process.exitCode = 1;
}
