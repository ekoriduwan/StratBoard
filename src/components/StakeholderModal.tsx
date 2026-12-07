import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Trash2, MapPin, Inbox } from 'lucide-react';
import {
  CATEGORIES,
  QuadrantId,
  SUPPORT_META,
  Stakeholder,
  StakeholderCategory,
  SupportLevel,
  getQuadrant,
  getQuadrantTheme,
  getSupportTheme,
} from '../types/stakeholder';

interface StakeholderModalProps {
  isOpen: boolean;
  isDark: boolean;
  initialData: Stakeholder | null;
  onClose: () => void;
  onSave: (stakeholder: Omit<Stakeholder, 'id' | 'updatedAt'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const QUADRANT_ORDER: QuadrantId[] = [
  'manage_closely',
  'keep_satisfied',
  'keep_informed',
  'monitor',
];

export const StakeholderModal: React.FC<StakeholderModalProps> = ({
  isOpen,
  isDark,
  initialData,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState<StakeholderCategory>('Internal');
  const [support, setSupport] = useState<SupportLevel>('supporter');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [placed, setPlaced] = useState(true);
  const [power, setPower] = useState(75);
  const [interest, setInterest] = useState(75);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setName(initialData.name);
      setRole(initialData.role);
      setOrganization(initialData.organization);
      setCategory(initialData.category);
      setSupport(initialData.support);
      setEmail(initialData.email);
      setPhone(initialData.phone);
      setNotes(initialData.notes);
      setPlaced(initialData.placed);
      setPower(initialData.power);
      setInterest(initialData.interest);
    } else {
      setName('');
      setRole('');
      setOrganization('');
      setCategory('Internal');
      setSupport('supporter');
      setEmail('');
      setPhone('');
      setNotes('');
      setPlaced(false);
      setPower(75);
      setInterest(75);
    }
    setError('');
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const activeQuadrant = getQuadrant(power, interest);
  const activeMeta = getQuadrantTheme(activeQuadrant, isDark);

  const handleSelectQuadrantPreset = (qId: QuadrantId) => {
    const meta = getQuadrantTheme(qId, isDark);
    setPlaced(true);
    setPower(meta.defaultPower);
    setInterest(meta.defaultInterest);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama stakeholder wajib diisi.');
      return;
    }

    onSave(
      {
        name: name.trim(),
        role: role.trim() || 'Stakeholder',
        organization: organization.trim() || '-',
        category,
        support,
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        placed,
        power,
        interest,
      },
      initialData?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#0F172A]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A8A] text-white dark:bg-[#2563EB]">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {initialData ? 'Ubah Identitas Stakeholder' : 'Tambah Identitas Stakeholder'}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Lengkapi profil, sikap dukungan, dan penempatan pada matriks kuadran.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C] dark:border-[#9F1239] dark:bg-[#4C0519]/60 dark:text-[#FDA4AF]">
              {error}
            </div>
          )}

          {/* Identity Section */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Nama Lengkap / Entitas <span className="text-[#E11D48]">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Hendra Wijaya atau Dinas Kominfo"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Jabatan / Peran
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Contoh: VP Operations"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Organisasi / Divisi
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Contoh: Direktorat Operasional"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Email (Opsional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@instansi.id"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Telepon / WhatsApp (Opsional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 812-xxxx-xxxx"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Kategori Stakeholder
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'border-[#1E3A8A] bg-[#EFF6FF] text-[#1E3A8A] shadow-2xs dark:border-[#60A5FA] dark:bg-[#172554] dark:text-[#93C5FD]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-[#334155]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Support Level */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Sikap / Tingkat Dukungan
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(SUPPORT_META) as SupportLevel[]).map((lvl) => {
                const meta = getSupportTheme(lvl, isDark);
                const active = support === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSupport(lvl)}
                    style={{
                      backgroundColor: active
                        ? meta.bg
                        : isDark
                        ? '#1E293B'
                        : '#FFFFFF',
                      borderColor: active
                        ? meta.dotHex
                        : isDark
                        ? '#334155'
                        : '#E2E8F0',
                      color: active
                        ? meta.text
                        : isDark
                        ? '#CBD5E1'
                        : '#475569',
                    }}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-all hover:opacity-90"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.dotHex }}
                    />
                    <span className="truncate">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Placement / Mapping */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#334155] dark:text-[#CBD5E1]">
                Penempatan di Kuadran Mapping
              </span>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5 dark:border-[#334155] dark:bg-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setPlaced(false)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    !placed
                      ? 'bg-[#0F172A] text-white dark:bg-[#0F172A]'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white'
                  }`}
                >
                  <Inbox className="h-3.5 w-3.5" />
                  Antrean (Drag Nanti)
                </button>
                <button
                  type="button"
                  onClick={() => setPlaced(true)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    placed
                      ? 'bg-[#1E3A8A] text-white dark:bg-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Langsung Petakan
                </button>
              </div>
            </div>

            {!placed ? (
              <p className="text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                Stakeholder akan disimpan di panel kiri (
                <strong className="text-[#334155] dark:text-[#CBD5E1]">
                  Belum Dipetakan
                </strong>
                ). Anda dapat menyeret (<em>drag &amp; drop</em>) kartunya langsung ke kuadran yang diinginkan di kanvas matriks.
              </p>
            ) : (
              <div className="space-y-4">
                {/* Quick Quadrant Presets */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {QUADRANT_ORDER.map((qId) => {
                    const q = getQuadrantTheme(qId, isDark);
                    const isSelected = activeQuadrant === qId;
                    return (
                      <button
                        key={qId}
                        type="button"
                        onClick={() => handleSelectQuadrantPreset(qId)}
                        style={{
                          backgroundColor: isSelected
                            ? q.activeBg
                            : isDark
                            ? '#1E293B'
                            : '#FFFFFF',
                          borderColor: isSelected
                            ? q.accent
                            : isDark
                            ? '#334155'
                            : '#E2E8F0',
                        }}
                        className="rounded-lg border p-2 text-left transition-all hover:border-[#94A3B8]"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-mono-code text-[10px] font-bold"
                            style={{ color: q.accent }}
                          >
                            {q.code}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {q.title}
                        </div>
                        <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                          {q.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Sliders */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Tingkat Pengaruh (Power)
                      </span>
                      <span className="font-mono-code font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {power}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={96}
                      value={power}
                      onChange={(e) => setPower(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                        Tingkat Kepentingan (Interest)
                      </span>
                      <span className="font-mono-code font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {interest}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={96}
                      value={interest}
                      onChange={(e) => setInterest(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                    />
                  </div>
                </div>

                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: activeMeta.bg,
                    borderColor: activeMeta.border,
                  }}
                >
                  <span className="text-[#334155] dark:text-[#CBD5E1]">
                    Posisi Kuadran:{' '}
                    <strong style={{ color: activeMeta.accent }}>
                      {activeMeta.code} · {activeMeta.title} ({activeMeta.subtitle})
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Catatan Strategi &amp; Ekspektasi Utama
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tuliskan fokus kepentingan stakeholder, pendekatan komunikasi, atau langkah mitigasi..."
              className="w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div>
            {initialData && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialData.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECDD3] bg-white px-3 py-2 text-xs font-semibold text-[#BE123C] transition-colors hover:bg-[#FFF1F2] dark:border-[#9F1239] dark:bg-[#1E293B] dark:text-[#FDA4AF] dark:hover:bg-[#4C0519]/60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-[#334155]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              <Save className="h-3.5 w-3.5" />
              {initialData ? 'Simpan Perubahan' : 'Simpan Stakeholder'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
