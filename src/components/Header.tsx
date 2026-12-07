import React from 'react';
import {
  FileDown,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
} from 'lucide-react';
import { ProjectMeta } from '../types/stakeholder';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  project: ProjectMeta;
  totalCount: number;
  placedCount: number;
  onOpenNewStakeholder: () => void;
  onOpenProjectMeta: () => void;
  onOpenExportPdf: () => void;
  onLoadSampleData: () => void;
  onClearAll: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  project,
  totalCount,
  placedCount,
  onOpenNewStakeholder,
  onOpenProjectMeta,
  onOpenExportPdf,
  onLoadSampleData,
  onClearAll,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand + Project Info */}
        <div className="flex min-w-0 items-center gap-3.5">
          <BrandLogo className="h-10 w-10 shrink-0 shadow-sm" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-tight text-[#0F172A]">
                StratBoard
              </span>
              <span className="hidden rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#1E40AF] sm:inline-block">
                Stakeholder Mapping
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenProjectMeta}
              className="group mt-0.5 flex max-w-full items-center gap-1.5 text-left text-xs text-[#475569] transition-colors hover:text-[#0F172A]"
              title="Ubah informasi proyek & konteks strategi"
            >
              <span className="truncate font-medium text-[#334155]">
                {project.title || 'Proyek Tanpa Judul'}
              </span>
              <span className="hidden text-[#94A3B8] md:inline">·</span>
              <span className="hidden truncate text-[#64748B] md:inline">
                {project.period}
              </span>
              <Settings2 className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-colors group-hover:text-[#2563EB]" />
            </button>
          </div>
        </div>

        {/* Status Pill + Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div className="hidden items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#475569] lg:flex">
            <span className="inline-block h-2 w-2 rounded-full bg-[#2563EB]" />
            <span>
              <strong className="font-semibold text-[#0F172A]">{placedCount}</strong>/{totalCount} Dipetakan
            </span>
          </div>

          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            title="Reset data ke contoh awal"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Data</span>
          </button>

          {totalCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-[#64748B] transition-colors hover:border-[#FECDD3] hover:bg-[#FFF1F2] hover:text-[#BE123C]"
              title="Kosongkan semua stakeholder"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Kosongkan</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewStakeholder}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A8A] bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#1E40AF] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Stakeholder</span>
          </button>

          <button
            type="button"
            onClick={onOpenExportPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#1E293B] active:scale-[0.99]"
          >
            <FileDown className="h-4 w-4 text-[#60A5FA]" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};
