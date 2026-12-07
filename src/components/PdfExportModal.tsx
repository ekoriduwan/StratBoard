import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  FileDown,
  Printer,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import {
  ProjectMeta,
  QUADRANT_META,
  QuadrantId,
  SUPPORT_META,
  Stakeholder,
  SupportLevel,
  getInitials,
  getQuadrant,
} from '../types/stakeholder';

interface PdfExportModalProps {
  isOpen: boolean;
  project: ProjectMeta;
  stakeholders: Stakeholder[];
  onClose: () => void;
}

const PRIORITY_ORDER: Record<QuadrantId, number> = {
  manage_closely: 1,
  keep_satisfied: 2,
  keep_informed: 3,
  monitor: 4,
};

const ROWS_PER_PAGE = 8;

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  project,
  stakeholders,
  onClose,
}) => {
  const [includeTable, setIncludeTable] = useState(true);
  const [includeGuide, setIncludeGuide] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [exportError, setExportError] = useState('');

  const captureContainerRef = useRef<HTMLDivElement | null>(null);

  const placedStakeholders = useMemo(
    () => stakeholders.filter((s) => s.placed),
    [stakeholders]
  );

  const sortedStakeholders = useMemo(() => {
    return [...stakeholders].sort((a, b) => {
      if (a.placed !== b.placed) return a.placed ? -1 : 1;
      if (!a.placed && !b.placed) return a.name.localeCompare(b.name);
      const qA = PRIORITY_ORDER[getQuadrant(a.power, a.interest)];
      const qB = PRIORITY_ORDER[getQuadrant(b.power, b.interest)];
      if (qA !== qB) return qA - qB;
      return b.power - a.power;
    });
  }, [stakeholders]);

  const tablePages = useMemo(() => {
    if (!includeTable || sortedStakeholders.length === 0) return [];
    const chunks: Stakeholder[][] = [];
    for (let i = 0; i < sortedStakeholders.length; i += ROWS_PER_PAGE) {
      chunks.push(sortedStakeholders.slice(i, i + ROWS_PER_PAGE));
    }
    return chunks;
  }, [includeTable, sortedStakeholders]);

  if (!isOpen) return null;

  const counts: Record<QuadrantId, number> = {
    manage_closely: 0,
    keep_satisfied: 0,
    keep_informed: 0,
    monitor: 0,
  };
  placedStakeholders.forEach((s) => {
    counts[getQuadrant(s.power, s.interest)] += 1;
  });

  const supporterCount = stakeholders.filter(
    (s) => s.support === 'champion' || s.support === 'supporter'
  ).length;
  const riskCount = stakeholders.filter(
    (s) => s.support === 'skeptic' || s.support === 'blocker'
  ).length;

  const todayStr = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const totalPages = 1 + tablePages.length;

  const handleDownloadPdf = async () => {
    if (!captureContainerRef.current) return;
    setIsExporting(true);
    setExportError('');
    setExportDone(false);

    try {
      const pageNodes = Array.from(
        captureContainerRef.current.querySelectorAll<HTMLElement>('.pdf-capture-page')
      );

      if (pageNodes.length === 0) {
        throw new Error('Halaman printout tidak ditemukan.');
      }

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      for (let i = 0; i < pageNodes.length; i += 1) {
        const node = pageNodes[i];
        let dataUrl: string;
        try {
          dataUrl = await toPng(node, {
            pixelRatio: 2,
            backgroundColor: '#FFFFFF',
            width: 1122,
            height: 794,
            cacheBust: true,
          });
        } catch {
          // Fallback without embedding external font CSS if blocked by browser CORS
          dataUrl = await toPng(node, {
            pixelRatio: 2,
            backgroundColor: '#FFFFFF',
            width: 1122,
            height: 794,
            fontEmbedCSS: '',
          });
        }

        if (i > 0) {
          pdf.addPage('a4', 'landscape');
        }
        pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
      }

      const safeTitle = (project.title || 'Stakeholder-Mapping')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      pdf.save(`stratboard-${safeTitle || 'report'}.pdf`);
      setExportDone(true);
      setTimeout(() => setExportDone(false), 3500);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? `Gagal membuat PDF: ${err.message}`
          : 'Terjadi kesalahan saat mengekspor PDF.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativePrint = () => {
    window.print();
  };

  const buildPages = (forPrintOnly = false): React.ReactNode[] => {
    const pages: React.ReactNode[] = [];

    // PAGE 1: Executive Matrix Report
    pages.push(
      <div
        key="page-1"
        className={`${
          forPrintOnly ? 'print-page' : 'pdf-capture-page'
        } relative flex h-[794px] w-[1122px] shrink-0 flex-col justify-between bg-white p-8 text-[#0F172A]`}
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* Top Executive Banner */}
        <div>
          <div className="flex items-start justify-between border-b-2 border-[#0F172A] pb-3.5">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-10 w-10 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    StratBoard
                  </span>
                  <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1E3A8A]">
                    STAKEHOLDER MAPPING REPORT
                  </span>
                </div>
                <h1 className="font-display mt-0.5 text-xl font-bold text-[#0F172A]">
                  {project.title}
                </h1>
              </div>
            </div>

            <div className="text-right text-[11px] text-[#475569]">
              <div>
                <strong className="text-[#0F172A]">{project.organization}</strong> ·{' '}
                {project.period}
              </div>
              <div>Disusun oleh: {project.strategist}</div>
              <div>Tanggal Cetak: {todayStr}</div>
            </div>
          </div>

          {/* Objective & KPI Row */}
          <div className="mt-3 flex items-stretch justify-between gap-4">
            <div className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                Tujuan Pemetaan
              </div>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#334155]">
                {project.objective || 'Pemetaan posisi pengaruh dan kepentingan stakeholder strategis.'}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-center">
                <div className="font-mono-code text-lg font-bold text-[#0F172A]">
                  {stakeholders.length}
                </div>
                <div className="text-[10px] font-medium text-[#64748B]">
                  Total Stakeholder
                </div>
              </div>
              <div className="rounded-xl border border-[#C7D2FE] bg-[#F5F7FF] px-3.5 py-2 text-center">
                <div className="font-mono-code text-lg font-bold text-[#1E3A8A]">
                  {counts.manage_closely}
                </div>
                <div className="text-[10px] font-medium text-[#1E3A8A]">
                  Kelola Intensif
                </div>
              </div>
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2 text-center">
                <div className="font-mono-code text-lg font-bold text-[#065F46]">
                  {supporterCount}
                </div>
                <div className="text-[10px] font-medium text-[#065F46]">
                  Pendukung
                </div>
              </div>
              <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2 text-center">
                <div className="font-mono-code text-lg font-bold text-[#9F1239]">
                  {riskCount}
                </div>
                <div className="text-[10px] font-medium text-[#9F1239]">
                  Skeptis / Risiko
                </div>
              </div>
            </div>
          </div>

          {/* Matrix Visualization */}
          <div className="mt-3.5 flex items-stretch gap-2.5">
            {/* Y Axis */}
            <div className="flex w-6 shrink-0 flex-col items-center justify-between py-2">
              <span className="font-mono-code text-[9px] font-semibold text-[#64748B]">
                100
              </span>
              <span
                className="font-display whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.14em] text-[#334155]"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                Tingkat Pengaruh (Power) ↑
              </span>
              <span className="font-mono-code text-[9px] font-semibold text-[#64748B]">
                0
              </span>
            </div>

            {/* 2x2 Grid */}
            <div className="flex-1">
              <div className="relative h-[475px] w-full overflow-hidden rounded-xl border-2 border-[#CBD5E1] bg-white">
                {/* Q2 Top-Left */}
                <div
                  className="absolute left-0 top-0 h-1/2 w-1/2 border-b border-r border-[#CBD5E1] p-3"
                  style={{ backgroundColor: QUADRANT_META.keep_satisfied.bgHex }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono-code text-[10px] font-bold text-[#B45309]">
                        Q2 · KEEP SATISFIED
                      </span>
                      <div className="font-display text-xs font-bold text-[#0F172A]">
                        Jaga Kepuasan ({counts.keep_satisfied})
                      </div>
                    </div>
                  </div>
                </div>

                {/* Q1 Top-Right */}
                <div
                  className="absolute right-0 top-0 h-1/2 w-1/2 border-b border-[#CBD5E1] p-3"
                  style={{ backgroundColor: QUADRANT_META.manage_closely.bgHex }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono-code text-[10px] font-bold text-[#1E3A8A]">
                        Q1 · MANAGE CLOSELY
                      </span>
                      <div className="font-display text-xs font-bold text-[#0F172A]">
                        Kelola Intensif ({counts.manage_closely})
                      </div>
                    </div>
                  </div>
                </div>

                {/* Q4 Bottom-Left */}
                <div
                  className="absolute bottom-0 left-0 h-1/2 w-1/2 border-r border-[#CBD5E1] p-3"
                  style={{ backgroundColor: QUADRANT_META.monitor.bgHex }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono-code text-[10px] font-bold text-[#475569]">
                        Q4 · MONITOR
                      </span>
                      <div className="font-display text-xs font-bold text-[#0F172A]">
                        Pantau Berkala ({counts.monitor})
                      </div>
                    </div>
                  </div>
                </div>

                {/* Q3 Bottom-Right */}
                <div
                  className="absolute bottom-0 right-0 h-1/2 w-1/2 p-3"
                  style={{ backgroundColor: QUADRANT_META.keep_informed.bgHex }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono-code text-[10px] font-bold text-[#0F766E]">
                        Q3 · KEEP INFORMED
                      </span>
                      <div className="font-display text-xs font-bold text-[#0F172A]">
                        Beri Informasi ({counts.keep_informed})
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dashed Center Lines */}
                <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-[#94A3B8]" />
                <div className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-[#94A3B8]" />

                {/* Plotted Stakeholders */}
                {placedStakeholders.map((s) => {
                  const support = SUPPORT_META[s.support];
                  return (
                    <div
                      key={s.id}
                      style={{
                        left: `${s.interest}%`,
                        bottom: `${s.power}%`,
                        transform: 'translate(-50%, 50%)',
                      }}
                      className="absolute z-10 w-[142px] rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 shadow-xs"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[9px] font-bold text-white"
                          style={{ backgroundColor: support.dotHex }}
                        >
                          {getInitials(s.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[10px] font-bold leading-tight text-[#0F172A]">
                            {s.name}
                          </div>
                          <div className="truncate text-[9px] text-[#64748B]">
                            {s.role}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X Axis */}
              <div className="mt-1.5 flex items-center justify-between px-1">
                <span className="font-mono-code text-[9px] font-semibold text-[#64748B]">
                  0 (Rendah)
                </span>
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#334155]">
                  Tingkat Kepentingan (Interest) →
                </span>
                <span className="font-mono-code text-[9px] font-semibold text-[#64748B]">
                  100 (Tinggi)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Legend & Page Number */}
        <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-[10px] text-[#475569]">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#0F172A]">Legenda Sikap:</span>
            {(Object.keys(SUPPORT_META) as SupportLevel[]).map((lvl) => (
              <span key={lvl} className="inline-flex items-center gap-1">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: SUPPORT_META[lvl].dotHex }}
                />
                {SUPPORT_META[lvl].label}
              </span>
            ))}
          </div>
          <span className="font-mono-code font-semibold text-[#64748B]">
            Halaman 1 / {totalPages}
          </span>
        </div>
      </div>
    );

    // PAGE 2+: Detailed Stakeholder Register
    tablePages.forEach((rows, pageIdx) => {
      const isLastPage = pageIdx === tablePages.length - 1;
      pages.push(
        <div
          key={`page-${pageIdx + 2}`}
          className={`${
            forPrintOnly ? 'print-page' : 'pdf-capture-page'
          } relative flex h-[794px] w-[1122px] shrink-0 flex-col justify-between bg-white p-8 text-[#0F172A]`}
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <div>
              {/* Running Header */}
              <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3">
                <div>
                  <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    StratBoard · Lampiran Daftar &amp; Strategi Stakeholder
                  </span>
                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    {project.title}
                  </h2>
                </div>
                <div className="text-right text-[11px] text-[#64748B]">
                  <div>{project.organization}</div>
                  <div>{todayStr}</div>
                </div>
              </div>

              {/* Register Table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-[#CBD5E1]">
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#0F172A] text-white">
                      <th className="px-3 py-2.5 font-semibold">Stakeholder</th>
                      <th className="px-3 py-2.5 font-semibold">Organisasi &amp; Kategori</th>
                      <th className="px-3 py-2.5 font-semibold">Kuadran Strategi</th>
                      <th className="px-3 py-2.5 text-center font-semibold">Skor (P / I)</th>
                      <th className="px-3 py-2.5 font-semibold">Sikap Dukungan</th>
                      <th className="px-3 py-2.5 font-semibold">Catatan &amp; Rencana Pendekatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {rows.map((s) => {
                      const support = SUPPORT_META[s.support];
                      const q = s.placed
                        ? QUADRANT_META[getQuadrant(s.power, s.interest)]
                        : null;
                      return (
                        <tr key={s.id} className="bg-white align-top">
                          <td className="px-3 py-2.5">
                            <div className="font-bold text-[#0F172A]">{s.name}</div>
                            <div className="text-[10px] text-[#475569]">{s.role}</div>
                            {(s.email || s.phone) && (
                              <div className="mt-0.5 text-[9px] text-[#64748B]">
                                {[s.email, s.phone].filter(Boolean).join(' · ')}
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-medium text-[#334155]">
                              {s.organization}
                            </div>
                            <span className="mt-1 inline-block rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[9px] font-semibold text-[#475569]">
                              {s.category}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            {q ? (
                              <span
                                className="inline-block rounded-md px-2 py-1 text-[10px] font-bold"
                                style={{
                                  backgroundColor: q.badgeBgHex,
                                  color: q.badgeTextHex,
                                }}
                              >
                                {q.code} · {q.title}
                              </span>
                            ) : (
                              <span className="inline-block rounded-md bg-[#F1F5F9] px-2 py-1 text-[10px] font-medium text-[#64748B]">
                                Belum Dipetakan
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-center font-mono-code text-[10px] font-semibold text-[#0F172A]">
                            {s.placed ? `${s.power}% / ${s.interest}%` : '-'}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: support.bgHex,
                                borderColor: support.borderHex,
                                color: support.textHex,
                              }}
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: support.dotHex }}
                              />
                              {support.label}
                            </span>
                          </td>
                          <td className="max-w-[280px] px-3 py-2.5 text-[10px] leading-relaxed text-[#334155]">
                            {s.notes || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Strategy Guide on last page */}
              {isLastPage && includeGuide && (
                <div className="mt-4 grid grid-cols-4 gap-2.5">
                  {(
                    [
                      'manage_closely',
                      'keep_satisfied',
                      'keep_informed',
                      'monitor',
                    ] as QuadrantId[]
                  ).map((qId) => {
                    const q = QUADRANT_META[qId];
                    return (
                      <div
                        key={qId}
                        className="rounded-xl border p-2.5"
                        style={{
                          backgroundColor: q.bgHex,
                          borderColor: q.borderHex,
                        }}
                      >
                        <div
                          className="text-[10px] font-bold"
                          style={{ color: q.accentHex }}
                        >
                          {q.code} · {q.title}
                        </div>
                        <p className="mt-1 text-[9.5px] leading-snug text-[#334155]">
                          {q.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Page Footer */}
            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-[10px] text-[#64748B]">
              <span>StratBoard — Dokumen Strategi Internal</span>
              <span className="font-mono-code font-semibold">
                Halaman {pageIdx + 2} / {totalPages}
              </span>
            </div>
          </div>
      );
    });

    return pages;
  };

  const previewPages = buildPages(false);
  const printPages = buildPages(true);

  return (
    <>
      {/* Modal UI */}
      <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-4 backdrop-blur-xs">
        <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] shadow-2xl dark:border-[#1E293B] dark:bg-[#090E1A]">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-6 py-4 dark:border-[#1E293B] dark:bg-[#0F172A]">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Pratinjau Printout &amp; Ekspor PDF (A4 Landscape)
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Siap dicetak atau diunduh sebagai dokumen PDF beresolusi tinggi ({totalPages}{' '}
                halaman).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={includeTable}
                  onChange={(e) => setIncludeTable(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
                Sertakan Tabel Stakeholder
              </label>

              {includeTable && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  <input
                    type="checkbox"
                    checked={includeGuide}
                    onChange={(e) => setIncludeGuide(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#1E3A8A] dark:accent-[#60A5FA]"
                  />
                  Panduan Kuadran
                </label>
              )}

              <button
                type="button"
                onClick={handleNativePrint}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0] dark:hover:bg-[#334155]"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak / Print</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#1E40AF] disabled:opacity-60 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyiapkan PDF...</span>
                  </>
                ) : exportDone ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" />
                    <span>PDF Terunduh</span>
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    <span>Unduh PDF (.pdf)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {exportError && (
            <div className="mx-6 mt-3 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2 text-xs font-medium text-[#BE123C]">
              {exportError}
            </div>
          )}

          {/* Scaled Preview Area */}
          <div className="flex-1 overflow-auto p-6">
            <div className="mx-auto flex flex-col items-center gap-6">
              {previewPages.map((pageNode, idx) => (
                <div
                  key={`preview-wrapper-${idx}`}
                  className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-lg"
                  style={{
                    width: '898px',
                    height: '635px',
                  }}
                >
                  <div
                    style={{
                      transform: 'scale(0.8)',
                      transformOrigin: 'top left',
                      width: '1122px',
                      height: '794px',
                    }}
                  >
                    {pageNode}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Off-screen unscaled container for clean html-to-image capture */}
      <div
        ref={captureContainerRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed -left-[99999px] top-0 flex flex-col gap-4"
      >
        {previewPages}
      </div>

      {/* Print-only container for native browser Print -> Save as PDF */}
      <div className="print-only-root hidden">{printPages}</div>
    </>
  );
};
