const rawPdfBase = import.meta.env.VITE_PDF_BASE_URL || './pdfs/';
const rawFigureBase = import.meta.env.VITE_FIGURE_BASE_URL || './';

export const ACCESS_PASSPHRASE_HASH: string = (
  import.meta.env.VITE_ACCESS_PASSPHRASE_HASH || ''
).trim().toLowerCase();

function ensureTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}

/**
 * 构建 PDF 下载地址：
 * - 若 pdfFile 形如 "pdfs/NN5AYY2M.pdf"，自动提取文件名并与 VITE_PDF_BASE_URL 拼接
 * - 支持相对路径 ./pdfs/（离线便携包与本地开发）与远程对象存储 URL
 */
export function getPdfUrl(pdfFile: string): string {
  const filename = pdfFile.replace(/^\/?pdfs\//i, '').replace(/^\.\//, '');
  const base = ensureTrailingSlash(rawPdfBase);
  return `${base}${encodeURIComponent(filename)}`;
}

/**
 * 构建配图资源地址（Tier A 截图 / Tier B 概念 SVG）
 */
export function getFigureUrl(src: string | null): string | null {
  if (!src) return null;
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src;
  const cleaned = src.replace(/^\/+/, '').replace(/^\.\//, '');
  const base = ensureTrailingSlash(rawFigureBase);
  return `${base}${cleaned}`;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
