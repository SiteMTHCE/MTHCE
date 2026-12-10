import {useState, useRef} from 'react';
import {Upload, Trash2, Loader2, CheckCircle2, AlertCircle} from 'lucide-react';
import type {LocalizedText} from '../../types/site';
import {optimizeImageBeforeUpload} from '../../lib/imageOptimizer';
import {uploadOptimizedImageToGitHub} from '../../lib/contentApi';

export function LocalizedInput({
  label,
  value,
  onChange,
  placeholderEn = '',
  placeholderBn = '',
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  placeholderEn?: string;
  placeholderBn?: string;
}) {
  return (
    <div className="space-y-2 border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
      <div className="text-xs font-bold uppercase tracking-wider text-[#101D3B]">{label}</div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label className="block font-mono text-[11px] text-[#525B68]">English (EN)</label>
          <input
            type="text"
            value={value.en}
            onChange={(e) => onChange({...value, en: e.target.value})}
            placeholder={placeholderEn}
            className="mt-1 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm text-[#222831] focus:border-[#C6A449] focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] text-[#525B68]">Bangla (বাংলা)</label>
          <input
            type="text"
            value={value.bn}
            onChange={(e) => onChange({...value, bn: e.target.value})}
            placeholder={placeholderBn}
            className="mt-1 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm text-[#222831] focus:border-[#C6A449] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export function LocalizedTextarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-2 border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
      <div className="text-xs font-bold uppercase tracking-wider text-[#101D3B]">{label}</div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label className="block font-mono text-[11px] text-[#525B68]">English (EN)</label>
          <textarea
            rows={rows}
            value={value.en}
            onChange={(e) => onChange({...value, en: e.target.value})}
            className="mt-1 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm text-[#222831] focus:border-[#C6A449] focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] text-[#525B68]">Bangla (বাংলা)</label>
          <textarea
            rows={rows}
            value={value.bn}
            onChange={(e) => onChange({...value, bn: e.target.value})}
            className="mt-1 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm text-[#222831] focus:border-[#C6A449] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export function ImageUploadField({
  label,
  imageUrl,
  uploadLabel,
  onChangeUrl,
  allowRemove = false,
  suggestedSize = '1200 × 800 px (recommended max 1600px)',
}: {
  label: string;
  imageUrl: string;
  uploadLabel: string;
  onChangeUrl: (nextUrl: string) => void;
  allowRemove?: boolean;
  suggestedSize?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setUploading(true);
    setStatusMsg(null);
    try {
      const optimized = await optimizeImageBeforeUpload(file);
      const result = await uploadOptimizedImageToGitHub(optimized.file, uploadLabel);
      if (!result.ok || !result.url) {
        setStatusMsg({
          type: 'err',
          text: result.error || 'Upload to GitHub failed.',
        });
      } else {
        onChangeUrl(result.url);
        setStatusMsg({
          type: 'ok',
          text: `Uploaded as WebP (${optimized.originalSizeKb}KB → ${optimized.optimizedSizeKb}KB). Remember to Save Changes.`,
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Image optimization failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
            {label}
          </span>
          <span className="mt-1 block font-mono text-[11px] font-medium text-[#B08F36]">
            Suggested Size: {suggestedSize}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 bg-[#101D3B] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploading ? 'Optimizing & Uploading...' : 'Upload / Replace'}</span>
          </button>

          {allowRemove && imageUrl && (
            <button
              type="button"
              onClick={() => onChangeUrl('')}
              className="inline-flex items-center gap-1 border border-red-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              title="Remove image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={label}
            className="h-20 w-28 shrink-0 border border-[#101D3B]/15 bg-white object-cover"
          />
        ) : (
          <div className="flex h-20 w-28 shrink-0 items-center justify-center border border-dashed border-[#101D3B]/25 bg-white text-[11px] text-[#525B68]">
            No Image
          </div>
        )}

        <div className="flex-1">
          <label className="block font-mono text-[11px] text-[#525B68]">Asset Path / URL</label>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => onChangeUrl(e.target.value)}
            placeholder="/uploads/example.webp"
            className="mt-1 w-full border border-[#101D3B]/20 bg-white px-3 py-1.5 font-mono text-xs text-[#222831] focus:border-[#C6A449] focus:outline-none"
          />
        </div>
      </div>

      {statusMsg && (
        <div
          className={`mt-3 flex items-start gap-2 px-3 py-2 text-xs ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}
    </div>
  );
}
