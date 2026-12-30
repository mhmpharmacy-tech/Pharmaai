import batch001 from './pillixBatch001.json';
import batch002 from './pillixBatch002.json';
import batch003 from './pillixBatch003.json';
import batch004 from './pillixBatch004.json';
import batch005 from './pillixBatch005.json';
import batch006 from './pillixBatch006.json';
import batch007 from './pillixBatch007.json';

// Directory-only records. Keep these separate from photographed label GTINs.
export const PILLIX_BATCHES = {
  '001': batch001,
  '002': batch002,
  '003': batch003,
  '004': batch004,
  '005': batch005,
  '006': batch006,
  '007': batch007,
} as const;
