import React from 'react';
import {
  LayoutGrid,
  Maximize2,
  Minimize2,
  Move,
  Info,
} from 'lucide-react';
import {
  QuadrantId,
  SUPPORT_META,
  Stakeholder,
  StakeholderCategory,
  SupportLevel,
  getInitials,
  getQuadrant,
  getQuadrantTheme,
} from '../types/stakeholder';

export interface DragPreviewState {
  stakeholder: Stakeholder;
  clientX: number;
  clientY: number;
  isOverMatrix: boolean;
  previewPower: number;
  previewInterest: number;
}

interface QuadrantMatrixProps {
  stakeholders: Stakeholder[];
  selectedId: string | null;
  isDark: boolean;
  categoryFilter: StakeholderCategory | 'ALL';
  compactMode: boolean;
  onToggleCompactMode: () => void;
  matrixAreaRef: React.RefObject<HTMLDivElement | null>;
  dragPreview: DragPreviewState | null;
  onSelectStakeholder: (id: string) => void;
  onStartPointerDrag: (
    e: React.PointerEvent<HTMLElement>,
    stakeholder: Stakeholder
  ) => void;
}

const MATRIX_QUADRANTS: { id: QuadrantId; positionClass: string }[] = [
  { id: 'keep_satisfied', positionClass: 'top-0 left-0 border-r border-b' },
  { id: 'manage_closely', positionClass: 'top-0 right-0 border-b' },
  { id: 'monitor', positionClass: 'bottom-0 left-0 border-r' },
  { id: 'keep_informed', positionClass: 'bottom-0 right-0' },
];

export const QuadrantMatrix: React.FC<QuadrantMatrixProps> = ({
  stakeholders,
  selectedId,
  isDark,
  categoryFilter,
  compactMode,
  onToggleCompactMode,
  matrixAreaRef,
  dragPreview,
  onSelectStakeholder,
  onStartPointerDrag,
}) => {
  const placedStakeholders = stakeholders.filter((s) => {
    if (!s.placed) return false;
    if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
    return true;
  });

  const counts: Record<QuadrantId, number> = {
    manage_closely: 0,
    keep_satisfied: 0,
    keep_informed: 0,
    monitor: 0,
  };
  placedStakeholders.forEach((s) => {
    counts[getQuadrant(s.power, s.interest)] += 1;
  });

  const hoveredQuadrant =
    dragPreview && dragPreview.isOverMatrix
      ? getQuadrant(dragPreview.previewPower, dragPreview.previewInterest)
      : null;

  return (
    <section className="no-print flex flex-col rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-colors dark:border-[#1E293B] dark:bg-[#0F172A]">
      {/* Matrix Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3.5 dark:border-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1E3A8A] dark:bg-[#172554] dark:text-[#60A5FA]">
            <LayoutGrid className="h-4 w-4" />
          </div>
          <div>
            <h1 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] sm:text-base">
              Matriks Pemetaan Kuadran Stakeholder
            </h1>
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Power–Interest Grid · Seret dan lepaskan kartu untuk memposisikan stakeholder secara presisi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] text-[#64748B] dark:bg-[#1E293B] dark:text-[#94A3B8] sm:flex">
            <Move className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>Drag &amp; Drop Aktif</span>
          </div>

          <button
            type="button"
            onClick={onToggleCompactMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0] dark:hover:bg-[#334155]"
            title="Ubah tampilan node di kanvas"
          >
            {compactMode ? (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" />
                <span>Mode Kartu</span>
              </>
            ) : (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" />
                <span>Mode Pin Ringkas</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quadrant Summary Strip */}
      <div className="grid grid-cols-2 gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 dark:border-[#1E293B] dark:bg-[#0B1120] sm:grid-cols-4">
        {(
          ['manage_closely', 'keep_satisfied', 'keep_informed', 'monitor'] as QuadrantId[]
        ).map((qId) => {
          const q = getQuadrantTheme(qId, isDark);
          return (
            <div
              key={qId}
              className="flex items-center justify-between rounded-xl border bg-white px-3 py-2 dark:bg-[#1E293B]/60"
              style={{ borderColor: q.border }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono-code text-[10px] font-bold"
                    style={{ color: q.accent }}
                  >
                    {q.code}
                  </span>
                  <span className="truncate text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {q.title}
                  </span>
                </div>
                <p className="truncate text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                  {q.subtitle}
                </p>
              </div>
              <span
                className="font-mono-code ml-2 flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-bold"
                style={{
                  backgroundColor: q.badgeBg,
                  color: q.badgeText,
                }}
              >
                {counts[qId]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Matrix Interactive Area */}
      <div className="p-4 sm:p-6">
        <div className="flex items-stretch gap-3">
          {/* Y-Axis Label */}
          <div className="flex w-7 shrink-0 flex-col items-center justify-between py-2 select-none">
            <span className="font-mono-code text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8]">
              100%
            </span>
            <div className="flex flex-1 items-center justify-center">
              <span
                className="font-display whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] dark:text-[#CBD5E1]"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                Tingkat Pengaruh (Power) ↑
              </span>
            </div>
            <span className="font-mono-code text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8]">
              0%
            </span>
          </div>

          {/* 2x2 Quadrant Drop Zone */}
          <div className="relative flex-1">
            <div
              ref={matrixAreaRef}
              className="relative h-[520px] w-full overflow-hidden rounded-2xl border-2 border-[#CBD5E1] bg-white shadow-inner dark:border-[#334155] dark:bg-[#0B1120] sm:h-[580px]"
            >
              {/* 4 Quadrant Backgrounds */}
              {MATRIX_QUADRANTS.map(({ id, positionClass }) => {
                const q = getQuadrantTheme(id, isDark);
                const isHovered = hoveredQuadrant === id;
                return (
                  <div
                    key={id}
                    style={{
                      backgroundColor: isHovered ? q.activeBg : q.bg,
                      borderColor: isDark ? '#334155' : '#CBD5E1',
                    }}
                    className={`matrix-grid-bg absolute h-1/2 w-1/2 p-3.5 transition-colors duration-150 ${positionClass}`}
                  >
                    <div className="pointer-events-none flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="font-mono-code rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{
                              backgroundColor: q.badgeBg,
                              color: q.badgeText,
                            }}
                          >
                            {q.code}
                          </span>
                          <span className="font-display text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] sm:text-sm">
                            {q.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                          {q.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Center Dashed Axis Crosshair */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-[#94A3B8]/80 dark:border-[#475569]" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-[#94A3B8]/80 dark:border-[#475569]" />

              {/* Center Axis Badge */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#CBD5E1] bg-white/90 px-2 py-0.5 font-mono-code text-[9px] font-semibold text-[#64748B] shadow-2xs dark:border-[#334155] dark:bg-[#0F172A]/95 dark:text-[#94A3B8]">
                50 / 50
              </div>

              {/* Drop Target Crosshair Preview while dragging */}
              {dragPreview && dragPreview.isOverMatrix && (
                <div
                  className="pointer-events-none absolute z-20"
                  style={{
                    left: `${dragPreview.previewInterest}%`,
                    bottom: `${dragPreview.previewPower}%`,
                    transform: 'translate(-50%, 50%)',
                  }}
                >
                  <div className="h-8 w-8 rounded-full border-2 border-dashed border-[#2563EB] bg-[#2563EB]/15 dark:border-[#60A5FA] dark:bg-[#60A5FA]/20" />
                  <div className="mt-1 whitespace-nowrap rounded-md bg-[#0F172A] px-2 py-0.5 font-mono-code text-[10px] font-semibold text-white shadow-md dark:bg-[#2563EB]">
                    P:{dragPreview.previewPower}% · I:{dragPreview.previewInterest}%
                  </div>
                </div>
              )}

              {/* Stakeholder Nodes */}
              {placedStakeholders.map((s) => {
                const isSelected = selectedId === s.id;
                const isDraggingThis = dragPreview?.stakeholder.id === s.id;
                const support = SUPPORT_META[s.support];
                const q = getQuadrantTheme(getQuadrant(s.power, s.interest), isDark);

                return (
                  <div
                    key={s.id}
                    onPointerDown={(e) => onStartPointerDrag(e, s)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectStakeholder(s.id);
                    }}
                    style={{
                      left: `${s.interest}%`,
                      bottom: `${s.power}%`,
                      transform: 'translate(-50%, 50%)',
                    }}
                    className={`group absolute z-10 cursor-grab select-none touch-none transition-shadow active:cursor-grabbing ${
                      isDraggingThis ? 'opacity-25' : 'opacity-100'
                    } ${isSelected ? 'z-20' : 'hover:z-20'}`}
                  >
                    {compactMode ? (
                      <div
                        className={`flex items-center gap-1.5 rounded-full border bg-white py-1 pl-1 pr-2.5 shadow-sm transition-all dark:bg-[#1E293B] ${
                          isSelected
                            ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25 shadow-md dark:border-[#60A5FA] dark:ring-[#60A5FA]/30'
                            : 'border-[#CBD5E1] hover:border-[#64748B] hover:shadow-md dark:border-[#334155] dark:hover:border-[#64748B]'
                        }`}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: support.dotHex }}
                        >
                          {getInitials(s.name)}
                        </span>
                        <span className="max-w-[115px] truncate text-[11px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {s.name}
                        </span>
                      </div>
                    ) : (
                      <div
                        className={`w-[156px] rounded-xl border bg-white/95 p-2 shadow-sm backdrop-blur-xs transition-all dark:bg-[#1E293B]/95 sm:w-[172px] ${
                          isSelected
                            ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25 shadow-md dark:border-[#60A5FA] dark:ring-[#60A5FA]/30'
                            : 'border-[#CBD5E1] hover:border-[#64748B] hover:shadow-md dark:border-[#334155] dark:hover:border-[#64748B]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] font-display text-[11px] font-bold text-white dark:bg-[#334155]">
                            {getInitials(s.name)}
                            <span
                              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-[#1E293B]"
                              style={{ backgroundColor: support.dotHex }}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold leading-tight text-[#0F172A] dark:text-[#F8FAFC]">
                              {s.name}
                            </p>
                            <p className="truncate text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                              {s.role}
                            </p>
                          </div>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between gap-1 border-t border-[#F1F5F9] pt-1 dark:border-[#334155]">
                          <span
                            className="truncate rounded px-1 py-0.5 text-[9px] font-semibold"
                            style={{
                              backgroundColor: q.badgeBg,
                              color: q.badgeText,
                            }}
                          >
                            {s.category}
                          </span>
                          <span className="font-mono-code text-[9px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                            P{s.power}·I{s.interest}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Empty state overlay inside matrix */}
              {placedStakeholders.length === 0 && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="rounded-2xl border border-dashed border-[#94A3B8] bg-white/90 px-6 py-4 text-center shadow-sm dark:border-[#475569] dark:bg-[#0F172A]/90">
                    <Info className="mx-auto h-5 w-5 text-[#1E3A8A] dark:text-[#60A5FA]" />
                    <p className="mt-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Belum ada stakeholder di kanvas
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Seret kartu dari panel kiri atau klik &ldquo;Tambah Stakeholder&rdquo;.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* X-Axis Label */}
            <div className="mt-2.5 flex items-center justify-between px-1 select-none">
              <span className="font-mono-code text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                0% (Rendah)
              </span>
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] dark:text-[#CBD5E1]">
                Tingkat Kepentingan (Interest) →
              </span>
              <span className="font-mono-code text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                100% (Tinggi)
              </span>
            </div>
          </div>
        </div>

        {/* Support Legend Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
            Indikator Sikap Dukungan:
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {(Object.keys(SUPPORT_META) as SupportLevel[]).map((lvl) => {
              const m = SUPPORT_META[lvl];
              return (
                <div
                  key={lvl}
                  className="flex items-center gap-1.5 text-[11px] text-[#334155] dark:text-[#CBD5E1]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: m.dotHex }}
                  />
                  <span>{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
