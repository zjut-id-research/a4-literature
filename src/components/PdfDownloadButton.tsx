import { useEffect, useRef, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { getPdfUrl } from '../config/assets';
import type { PaperMasterItem } from '../types';

type DownloadPaper = Pick<PaperMasterItem, 'pdfFile' | 'downloadFilename' | 'pdfSizeMB'>;

export function PdfDownloadButton({ paper, primary = false }: { paper: DownloadPaper; primary?: boolean }) {
  const [started, setStarted] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), [paper.pdfFile]);
  if (!paper.pdfFile) return null;

  const size = Number.isFinite(paper.pdfSizeMB) ? ' · ' + paper.pdfSizeMB.toFixed(1) + ' MB' : '';
  return (
    <span className="download-control">
      <a
        className={'btn download-btn' + (primary ? ' btn-primary' : '')}
        href={getPdfUrl(paper.pdfFile)}
        download={paper.downloadFilename}
        onClick={() => {
          setStarted(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setStarted(false), 1800);
        }}
      >
        {started ? <Check size={15} aria-hidden="true" /> : <Download size={15} aria-hidden="true" />}
        {started ? (
          <>
            已开始下载<span className="download-size">{size}</span>
          </>
        ) : (
          '下载 PDF'
        )}
      </a>
      <span className="sr-only" role="status">
        {started ? '已开始下载' + size : ''}
      </span>
    </span>
  );
}
