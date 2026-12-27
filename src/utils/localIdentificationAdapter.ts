import { identifySmartQuery, identifyByBarcode, identifyByPackageFields, identifyReceiptLines, identifySimultaneousItems } from './drugIdentificationEngine';

export class LocalIdentificationInputError extends Error {}

function readText(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) {
    throw new LocalIdentificationInputError('Invalid or oversized identification input');
  }
  return value.trim();
}

export function identifyLocally(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new LocalIdentificationInputError('Expected an identification request');
  }
  const body = input as Record<string, unknown>;
  switch (body.mode) {
    case 'smart': return identifySmartQuery(readText(body.text, 256));
    case 'barcode': return identifyByBarcode(readText(body.text, 512));
    case 'receipt': return identifyReceiptLines(readText(body.text, 4000));
    case 'batch': return identifySimultaneousItems(readText(body.text, 2000));
    case 'package': {
      const fields: Record<string, string> = {};
      for (const key of ['brand', 'generic', 'strength', 'dosageForm', 'manufacturer', 'gtin', 'irc']) {
        if (body[key] !== undefined && body[key] !== '') fields[key] = readText(body[key], 256);
      }
      if (!Object.keys(fields).length) throw new LocalIdentificationInputError('Package evidence required');
      return identifyByPackageFields(fields);
    }
    default: throw new LocalIdentificationInputError('Unsupported identification mode');
  }
}
