type Detection = { rawValue: string };
type Detector = { detect(image: ImageBitmap): Promise<Detection[]> };
type DetectorConstructor = new (options?: { formats: string[] }) => Detector;

export async function readLocalImageBarcodes(dataUrl: string): Promise<string[]> {
  const NativeDetector = (globalThis as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector;
  if (!NativeDetector) throw new Error('مرورگر از بارکدخوان محلی پشتیبانی نمی‌کند؛ کد را دستی وارد کنید.');
  if (!/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl) || dataUrl.length > 20000000) {
    throw new Error('تصویر نامعتبر یا بیش از حد بزرگ است.');
  }
  const image = new Image();
  image.src = dataUrl;
  await image.decode();
  if (image.naturalWidth * image.naturalHeight > 24000000) throw new Error('ابعاد تصویر بیش از حد بزرگ است.');
  const bitmap = await createImageBitmap(image);
  try {
    const detector = new NativeDetector();
    const results = await detector.detect(bitmap);
    return [...new Set(results.map(r => r.rawValue.trim()).filter(v => v.length > 0 && v.length <= 512))];
  } finally {
    bitmap.close();
  }
}
