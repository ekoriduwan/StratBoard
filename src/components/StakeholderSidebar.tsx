import React, { useMemo, useState } from 'react';
import {
  GripVertical,
  Search,
  Plus,
  Inbox,
  Users,
  MapPin,
  Edit3,
  Filter,
} from 'lucide-react';
import {
  CATEGORIES,
  QUADRANT_META,
  SUPPORT_META,
  Stakeholder,
  StakeholderCategory,
  getInitials,
  getQuadrant,
} from '../types/stakeholder';

interface StakeholderSidebarProps {
  stakeholders: Stakeholder[];
  selectedId: string | null;
  draggingId: string | null;
  categoryFilter: StakeholderCategory | 'ALL';
  onCategoryFilterChange: (cat: StakeholderCategory | 'ALL') => void;
  onSelectStakeholder: (id: string) => void;
  onEditStakeholder: (stakeholder: Stakeholder) => void;
  onOpenNewStakeholder: () => void;
  onQuickPlace: (id: string) => void;
  onStartPointerDrag: (
    e: React.PointerEvent<HTMLElement>,
    stakeholder: Stakeholder
  ) => void;
}

export const StakeholderSidebar: React.FC<StakeholderSidebarProps> = ({
  stakeholders,
  selectedId,
  draggingId,
  categoryFilter,
  onCategoryFilterChange,
  onSelectStakeholder,
  onEditStakeholder,
  onOpenNewStakeholder,
  onQuickPlace,
  onStartPointerDrag,
}) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'unplaced'>('all');

  const unplaced = useMemo(
    () => stakeholders.filter((s) => !s.placed),
    [stakeholders]
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stakeholders.filter((s) => {
      if (activeTab === 'unplaced' && s.placed) return false;
      if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.organization.toLowerCase().includes(q)
      );
    });
  }, [stakeholders, activeTab, categoryFilter, search]);

  return (
    <aside className="no-print flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
      {/* Sidebar Header */}
      <div className="border-b border-[#E2E8F0] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-[#0F172A]">
              Daftar Stakeholder
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Seret kartu langsung ke kuadran matriks
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewStakeholder}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1E3A8A] transition-colors hover:bg-[#DBEAFE]"
            title="Tambah stakeholder baru"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'all'
                ? 'bg-white text-[#0F172A] shadow-2xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Semua ({stakeholders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('unplaced')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'unplaced'
                ? 'bg-white text-[#0F172A] shadow-2xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>Antrean ({unplaced.length})</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div className="mt-3 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, jabatan, organisasi..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 pl-8 pr-3 text-xs text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <select
              value={categoryFilter}
              onChange={(e) =>
                onCategoryFilterChange(e.target.value as StakeholderCategory | 'ALL')
              }
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] outline-none focus:border-[#2563EB]"
            >
              <option value="ALL">Semua Kategori</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  Kategori: {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Unplaced Callout Banner when viewing All and unplaced > 0 */}
      {activeTab === 'all' && unplaced.length > 0 && (
        <div className="mx-3 mt-3 flex items-center justify-between rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#92400E]">
          <span>
            <strong>{unplaced.length}</strong> stakeholder menunggu dipetakan
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('unplaced')}
            className="font-semibold underline hover:text-[#78350F]"
          >
            Lihat
          </button>
        </div>
      )}

      {/* Stakeholder List */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-8 text-center">
            <p className="text-xs font-medium text-[#475569]">
              {activeTab === 'unplaced'
                ? 'Semua stakeholder sudah ditempatkan di kuadran.'
                : 'Belum ada stakeholder yang sesuai.'}
            </p>
            <button
              type="button"
              onClick={onOpenNewStakeholder}
              className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Baru
            </button>
          </div>
        ) : (
          filteredList.map((s) => {
            const support = SUPPORT_META[s.support];
            const quadrant = s.placed ? QUADRANT_META[getQuadrant(s.power, s.interest)] : null;
            const isSelected = selectedId === s.id;
            const isDragging = draggingId === s.id;

            return (
              <div
                key={s.id}
                onClick={() => onSelectStakeholder(s.id)}
                className={`group relative rounded-xl border p-2.5 transition-all select-none ${
                  isDragging
                    ? 'border-dashed border-[#2563EB] bg-[#EFF6FF]/60 opacity-50'
                    : isSelected
                    ? 'border-[#2563EB] bg-[#EFF6FF]/50 ring-2 ring-[#2563EB]/15'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:shadow-xs'
                }`}
              >
                <div className="flex items-start gap-2">
                  {/* Drag Handle */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onStartPointerDrag(e, s);
                    }}
                    className="mt-0.5 flex h-7 w-6 shrink-0 cursor-grab items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#F1F5F9] hover:text-[#334155] active:cursor-grabbing touch-none"
                    title="Seret ke kuadran matriks"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>

                  {/* Avatar */}
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onStartPointerDrag(e, s);
                    }}
                    className="relative flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-lg bg-[#0F172A] font-display text-xs font-bold text-white active:cursor-grabbing touch-none"
                  >
                    {getInitials(s.name)}
                    <span
                      className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white"
                      style={{ backgroundColor: support.dotHex }}
                      title={support.label}
                    />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1">
                      <p className="truncate text-xs font-semibold text-[#0F172A]">
                        {s.name}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditStakeholder(s);
                        }}
                        className="rounded p-1 text-[#94A3B8] opacity-0 transition-opacity hover:bg-[#F1F5F9] hover:text-[#0F172A] group-hover:opacity-100"
                        title="Edit identitas"
                      >
                        <Edit3 className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="truncate text-[11px] text-[#475569]">
                      {s.role}
                      {s.organization && s.organization !== '-'
                        ? ` · ${s.organization}`
                        : ''}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                      {quadrant ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: quadrant.badgeBgHex,
                            color: quadrant.badgeTextHex,
                          }}
                        >
                          {quadrant.code} · {quadrant.title}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickPlace(s.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#1E3A8A] hover:border-[#2563EB] hover:bg-[#EFF6FF]"
                        >
                          <MapPin className="h-2.5 w-2.5" />
                          Tempatkan
                        </button>
                      )}

                      <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B]">
                        {s.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
