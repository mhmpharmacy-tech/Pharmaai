import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { catalogCsv, INTAKE_HEADERS, stageCatalogCsv } from '../src/data/catalogCsvBatches';
import { OBSERVED_CATALOG_ADDITIONS as references } from '../src/data/observedCatalogAdditions';

const [mode, input, output, ...extra] = process.argv.slice(2);
try {
  if (mode === 'references' && input && !output) {
    const headers = ['reference_id','source','source_url','product_type','brand','brand_fa','label_company',
      'ingredient','form','strength','volume_ml','variant','martindale_group','directory_section',
      'public_listing_nodes','photo_corroborated','identity_status','pack_count','gtin_on_label','package_photo_url'];
    writeFileSync(input, catalogCsv(headers, references.map(r => [
      r.id,r.source,r.sourceUrl,r.productType,r.brand,r.brandFa,r.labelCompany,r.ingredient,
      r.form,r.strength,r.volumeMl,r.variant,r.martindaleGroup,r.directorySection,
      r.publicListingNodes?.join('|'),r.source === 'photo' || !!r.alsoObservedInPhoto,
      r.gtinOnLabel ? 'gtin_observed_on_package_label' : 'source_reference_not_crosswalked',r.packCount,r.gtinOnLabel,r.packagePhotoUrl,
    ])), { flag:'wx', mode:0o600 });
    console.log(JSON.stringify({referenceRows:references.length,status:'source-references-only'}));
  } else if (mode === 'template' && input && !output) {
    writeFileSync(input,catalogCsv(INTAKE_HEADERS,[]),{flag:'wx',mode:0o600});
  } else if (mode === 'stage' && input && output && !extra.length) {
    const result = stageCatalogCsv(readFileSync(input,'utf8'));
    mkdirSync(output,{mode:0o700});
    for (const [i,batch] of result.batches.entries()) {
      const name = 'packages-' + String(i+1).padStart(3,'0') + '.csv';
      writeFileSync(join(output,name),catalogCsv(['package_id','source_references'],
        batch.map(row => [row.id,JSON.stringify(row.evidence)])),{flag:'wx',mode:0o600});
    }
    writeFileSync(join(output,'needs-review.csv'),
      catalogCsv(['source','source_record_id','package_id','reason'],result.review),{flag:'wx',mode:0o600});
    writeFileSync(join(output,'summary.json'),JSON.stringify(result.summary,null,2)+'\n',{flag:'wx',mode:0o600});
    console.log(JSON.stringify(result.summary));
  } else {
    throw new Error('Usage: catalog:csv references <out.csv> | template <out.csv> | stage <reviewed.csv> <new-output-dir>');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'CSV command failed');
  process.exitCode = 1;
}
