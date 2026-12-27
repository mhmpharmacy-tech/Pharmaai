import { spawn } from 'node:child_process';
import { isAbsolute } from 'node:path';

export async function recognizeLocalText(image: Buffer): Promise<string> {
  const tessdata = process.env.PHARMAAI_TESSDATA_DIR;
  if (!tessdata || !isAbsolute(tessdata)) throw new Error('LOCAL_OCR_NOT_CONFIGURED');
  if (!image.length || image.length > 10 * 1024 * 1024) throw new Error('INVALID_IMAGE_SIZE');
  return new Promise((resolve, reject) => {
    const child = spawn('tesseract', ['stdin', 'stdout', '--tessdata-dir', tessdata, '-l', 'fas+eng', '--psm', '6'], { shell: false, stdio: ['pipe', 'pipe', 'ignore'] });
    let output = '';
    const timer = setTimeout(() => { child.kill('SIGKILL'); reject(new Error('LOCAL_OCR_TIMEOUT')); }, 20000);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      output += chunk;
      if (output.length > 16000) { child.kill('SIGKILL'); reject(new Error('LOCAL_OCR_OUTPUT_LIMIT')); }
    });
    child.on('error', () => { clearTimeout(timer); reject(new Error('LOCAL_OCR_UNAVAILABLE')); });
    child.stdin.on('error', () => { child.kill(); reject(new Error('LOCAL_OCR_INPUT_FAILED')); });
    child.on('close', code => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error('LOCAL_OCR_FAILED'));
      else resolve(output.trim());
    });
    child.stdin.end(image);
  });
}
