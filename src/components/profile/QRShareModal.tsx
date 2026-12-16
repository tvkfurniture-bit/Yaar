import React, { useMemo, useState } from 'react';
import { Check, Copy, QrCode } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface QRShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  workerName: string;
  workerHeadline: string;
  slug: string;
}

/**
 * Generates a deterministic 15x15 QR-like SVG matrix from a string slug
 * so QR previews render reliably without external image requests.
 */
function buildDeterministicMatrix(seedText: string, size = 15): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const matrix: boolean[][] = [];
  for (let r = 0; r < size; r += 1) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const localR = r >= size - 4 ? r - (size - 4) : r;
        const localC = c >= size - 4 ? c - (size - 4) : c;
        const isBorder =
          localR === 0 || localR === 3 || localC === 0 || localC === 3;
        const isCenter = localR >= 1 && localR <= 2 && localC >= 1 && localC <= 2;
        row.push(isBorder || isCenter);
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        row.push((hash >>> 0) % 2 === 0);
      }
    }
    matrix.push(row);
  }
  return matrix;
}

export const QRShareModal: React.FC<QRShareModalProps> = ({
  isOpen,
  onClose,
  workerName,
  workerHeadline,
  slug,
}) => {
  const { notify } = useNotifications();
  const [copied, setCopied] = useState(false);

  const shareUrl = `${
    typeof window !== 'undefined' ? window.location.origin : 'https://hireme.in'
  }/#/p/${slug}`;

  const matrix = useMemo(() => buildDeterministicMatrix(slug), [slug]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      notify('Profile Link Copied', shareUrl, 'info');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Share URL Ready', shareUrl, 'info');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share Public HIREME Profile"
      subtitle="Anyone with this link or QR code can inspect verified reviews and hire directly."
      maxWidth="sm"
    >
      <div className="space-y-4 text-center">
        <div className="rounded-2xl border border-[#E2DED4] bg-[#FAF9F6] p-5 flex flex-col items-center">
          <div className="rounded-2xl bg-white p-3.5 border border-[#E2DED4] shadow-sm">
            <svg
              width="150"
              height="150"
              viewBox="0 0 15 15"
              role="img"
              aria-label={`QR code for ${workerName}`}
            >
              {matrix.map((row, rIdx) =>
                row.map((filled, cIdx) =>
                  filled ? (
                    <rect
                      key={`${rIdx}-${cIdx}`}
                      x={cIdx}
                      y={rIdx}
                      width="0.92"
                      height="0.92"
                      rx="0.15"
                      fill="#244E3B"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>
          <p className="mt-3 text-sm font-bold text-[#242521]">{workerName}</p>
          <p className="text-xs text-[#5A5C56]">{workerHeadline}</p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#EBF3EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#38765A]">
            <QrCode className="h-3 w-3" />
            Verified HIREME Hire Card
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E2DED4] bg-white p-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Public profile URL"
            className="flex-1 bg-transparent px-2 text-xs text-[#5A5C56] focus:outline-none truncate"
          />
          <Button
            size="sm"
            variant={copied ? 'secondary' : 'primary'}
            leftIcon={
              copied ? (
                <Check className="h-3.5 w-3.5 text-[#10B981]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )
            }
            onClick={handleCopy}
          >
            {copied ? 'Copied' : 'Copy Link'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
