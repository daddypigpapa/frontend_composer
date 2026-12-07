import React, { useEffect, useMemo, useState } from 'react';
import { loadDesignStyle } from '../data/designStyles';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileText,
  X,
} from 'lucide-react';
import { useDocStore } from '../store/useDocStore';
import { generatePromptMarkdown } from '../utils/promptGenerator';
import { validateDoc } from '../utils/validation';

function sanitizeFilename(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-');
  return cleaned || 'untitled';
}

/**
 * Lightweight, safe Markdown renderer for preview tab (headings, tables, lists, inline code).
 */
const SimpleMarkdownPreview: React.FC<{ markdown: string }> = ({ markdown }) => {
  const lines = markdown.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Table block
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const headers = tableLines[0]
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim());
      const rows = tableLines.slice(2).map((row) =>
        row
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim())
      );

      elements.push(
        <div key={`tbl-${i}`} className="overflow-x-auto my-2">
          <table className="w-full border-collapse text-xs border border-slate-200">
            <thead className="bg-slate-100">
              <tr>
                {headers.map((h, idx) => (
                  <th
                    key={idx}
                    className="border border-slate-200 px-2 py-1 text-left font-semibold text-slate-700"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="odd:bg-white even:bg-slate-50/50">
                  {r.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="border border-slate-200 px-2 py-1 text-slate-700"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={i} className="text-lg font-bold text-slate-900 mt-1 mb-2 pb-1 border-b border-slate-200">
          {line.slice(2)}
        </h1>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h2 key={i} className="text-sm font-bold text-slate-800 mt-4 mb-1.5">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('### ')) {
      elements.push(
        <h3 key={i} className="text-xs font-bold text-blue-700 mt-3 mb-1">
          {line.slice(4)}
        </h3>
      );
    } else if (line.trim().startsWith('- ')) {
      const indent = line.startsWith('  ') ? 'ml-5' : 'ml-2';
      elements.push(
        <div key={i} className={`text-xs text-slate-700 leading-relaxed ${indent}`}>
          • {line.trim().slice(2)}
        </div>
      );
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="h-1.5" />);
    } else {
      elements.push(
        <p key={i} className="text-xs text-slate-700 leading-relaxed">
          {line}
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-0.5">{elements}</div>;
};

export const ExportModal: React.FC = () => {
  const doc = useDocStore((s) => s.doc);
  const showExportModal = useDocStore((s) => s.showExportModal);
  const setShowExportModal = useDocStore((s) => s.setShowExportModal);
  const showToast = useDocStore((s) => s.showToast);

  const [tab, setTab] = useState<'preview' | 'raw'>('preview');
  const [copied, setCopied] = useState(false);

  // 디자인 스타일 원문은 고른 것 하나만 필요할 때 불러온다
  const styleSlug = doc.meta.designStyle;
  const [styleMd, setStyleMd] = useState<{ slug: string; md: string } | null>(null);
  useEffect(() => {
    if (!styleSlug || !showExportModal) return;
    let alive = true;
    loadDesignStyle(styleSlug)?.then((md) => alive && setStyleMd({ slug: styleSlug, md }));
    return () => {
      alive = false;
    };
  }, [styleSlug, showExportModal]);

  const warnings = useMemo(() => validateDoc(doc), [doc]);
  const markdown = useMemo(
    () =>
      generatePromptMarkdown(doc, warnings, styleMd?.slug === styleSlug ? styleMd?.md : undefined),
    [doc, warnings, styleMd, styleSlug]
  );

  if (!showExportModal) return null;

  const filename = `${sanitizeFilename(doc.meta.title)}-design-spec.md`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      showToast('프롬프트가 클립보드에 복사되었습니다.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('클립보드 복사에 실패했습니다.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`${filename} 다운로드 시작됨`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={() => setShowExportModal(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4.5 h-4.5 text-slate-800" />
            <h2 className="text-sm font-bold text-slate-900">
              구축 설계 프롬프트 출력
            </h2>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
              {filename}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowExportModal(false)}
            className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pre-export warnings (§10.1) */}
        {warnings.length > 0 && (
          <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 space-y-1.5 max-h-36 overflow-y-auto">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              출력 전 주의사항 {warnings.length}건 (무시하고 출력 가능)
            </div>
            <ul className="space-y-1 text-[11px] text-amber-800 pl-5 list-disc">
              {warnings.map((w) => (
                <li key={w.id}>{w.message}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Tabs & Actions bar */}
        <div className="px-5 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <div className="flex items-center rounded-md bg-slate-200/70 p-0.5">
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                tab === 'preview'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Markdown 미리보기
            </button>
            <button
              type="button"
              onClick={() => setTab('raw')}
              className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                tab === 'raw'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              원문
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? '복사됨' : '클립보드 복사'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              .md 다운로드
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 bg-white">
          {tab === 'preview' ? (
            <SimpleMarkdownPreview markdown={markdown} />
          ) : (
            <pre className="font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-4">
              {markdown}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
