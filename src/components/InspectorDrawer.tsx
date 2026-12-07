import React from 'react';
import {
  X,
  Edit3,
  Mail,
  Phone,
  Trash2,
  Inbox,
  Target,
  Building2,
  Tag,
} from 'lucide-react';
import {
  QuadrantId,
  Stakeholder,
  getInitials,
  getQuadrant,
  getQuadrantTheme,
  getSupportTheme,
} from '../types/stakeholder';

interface InspectorDrawerProps {
  stakeholder: Stakeholder | null;
  isDark: boolean;
  onClose: () => void;
  onEdit: (stakeholder: Stakeholder) => void;
  onUpdatePosition: (id: string, power: number, interest: number) => void;
  onUnplace: (id: string) => void;
  onDelete: (id: string) => void;
}

const QUADRANT_BUTTONS: QuadrantId[] = [
  'keep_satisfied',
  'manage_closely',
  'monitor',
  'keep_informed',
];

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  stakeholder,
  isDark,
  onClose,
  onEdit,
  onUpdatePosition,
  onUnplace,
  onDelete,
}) => {
  if (!stakeholder) return null;

  const support = getSupportTheme(stakeholder.support, isDark);
  const quadrantId = getQuadrant(stakeholder.power, stakeholder.interest);
  const quadrant = getQuadrantTheme(quadrantId, isDark);

  return (
    <div className="no-print flex flex-col rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-colors dark:border-[#1E293B] dark:bg-[#0F172A]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 rounded-t-2xl border-b border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] font-display text-sm font-bold text-white shadow-xs dark:bg-[#334155]">
            {getInitials(stakeholder.name)}
            <span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white dark:ring-[#0B1120]"
              style={{ backgroundColor: support.dotHex }}
            />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {stakeholder.name}
            </h3>
            <p className="truncate text-xs text-[#475569] dark:text-[#94A3B8]">
              {stakeholder.role}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
          title="Tutup panel detail"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4">
        {/* Status badges */}
        <div className="flex flex-wrap gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: support.bg,
              borderColor: support.border,
              color: support.text,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: support.dotHex }}
            />
            {support.label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-medium text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
            <Tag className="h-3 w-3" />
            {stakeholder.category}
          </span>
        </div>

        {/* Org & Contact */}
        <div className="space-y-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#334155] dark:border-[#1E293B] dark:bg-[#1E293B]/60 dark:text-[#CBD5E1]">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]" />
            <span className="truncate font-medium">{stakeholder.organization}</span>
          </div>
          {stakeholder.email && (
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]" />
              <span className="truncate">{stakeholder.email}</span>
            </div>
          )}
          {stakeholder.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]" />
              <span className="truncate">{stakeholder.phone}</span>
            </div>
          )}
        </div>

        {/* Quadrant & Sliders */}
        <div className="space-y-3 rounded-xl border border-[#E2E8F0] p-3 dark:border-[#1E293B]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              <Target className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" />
              Posisi Kuadran
            </span>
            {stakeholder.placed ? (
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: quadrant.badgeBg,
                  color: quadrant.badgeText,
                }}
              >
                {quadrant.code} · {quadrant.title}
              </span>
            ) : (
              <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#64748B] dark:bg-[#1E293B] dark:text-[#94A3B8]">
                Belum Dipetakan
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-[#475569] dark:text-[#94A3B8]">
                  Pengaruh (Power)
                </span>
                <span className="font-mono-code font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {stakeholder.power}%
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={96}
                value={stakeholder.power}
                onChange={(e) =>
                  onUpdatePosition(
                    stakeholder.id,
                    Number(e.target.value),
                    stakeholder.interest
                  )
                }
                className="h-1.5 w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-[#475569] dark:text-[#94A3B8]">
                  Kepentingan (Interest)
                </span>
                <span className="font-mono-code font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {stakeholder.interest}%
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={96}
                value={stakeholder.interest}
                onChange={(e) =>
                  onUpdatePosition(
                    stakeholder.id,
                    stakeholder.power,
                    Number(e.target.value)
                  )
                }
                className="h-1.5 w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>
          </div>

          {/* Quick Move 2x2 Grid */}
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            {QUADRANT_BUTTONS.map((qId) => {
              const q = getQuadrantTheme(qId, isDark);
              const active = stakeholder.placed && quadrantId === qId;
              return (
                <button
                  key={qId}
                  type="button"
                  onClick={() =>
                    onUpdatePosition(stakeholder.id, q.defaultPower, q.defaultInterest)
                  }
                  style={{
                    backgroundColor: active
                      ? q.activeBg
                      : isDark
                      ? '#1E293B'
                      : '#F8FAFC',
                    borderColor: active
                      ? q.accent
                      : isDark
                      ? '#334155'
                      : '#E2E8F0',
                  }}
                  className="rounded-lg border px-2 py-1.5 text-left transition-all hover:border-[#94A3B8]"
                >
                  <div
                    className="font-mono-code text-[9px] font-bold"
                    style={{ color: q.accent }}
                  >
                    {q.code}
                  </div>
                  <div className="truncate text-[11px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {q.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Strategic Guidance & Notes */}
        <div className="space-y-2">
          <div
            className="rounded-xl border p-3 text-xs"
            style={{
              backgroundColor: quadrant.bg,
              borderColor: quadrant.border,
            }}
          >
            <div className="font-semibold" style={{ color: quadrant.accent }}>
              Rekomendasi Strategi ({quadrant.subtitle})
            </div>
            <p className="mt-1 leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {quadrant.description}
            </p>
          </div>

          {stakeholder.notes && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3 dark:border-[#1E293B] dark:bg-[#1E293B]/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Catatan Khusus
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {stakeholder.notes}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onEdit(stakeholder)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Profil
          </button>

          {stakeholder.placed && (
            <button
              type="button"
              onClick={() => onUnplace(stakeholder.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-[#334155]"
              title="Kembalikan ke antrean belum dipetakan"
            >
              <Inbox className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(stakeholder.id)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#FECDD3] bg-white px-2.5 py-2 text-xs font-medium text-[#BE123C] hover:bg-[#FFF1F2] dark:border-[#9F1239] dark:bg-[#1E293B] dark:text-[#FDA4AF] dark:hover:bg-[#4C0519]/60"
            title="Hapus stakeholder"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
