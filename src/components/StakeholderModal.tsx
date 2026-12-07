import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Trash2, MapPin, Inbox } from 'lucide-react';
import {
  CATEGORIES,
  QUADRANT_META,
  QuadrantId,
  SUPPORT_META,
  Stakeholder,
  StakeholderCategory,
  SupportLevel,
  getQuadrant,
} from '../types/stakeholder';

interface StakeholderModalProps {
  isOpen: boolean;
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
  const activeMeta = QUADRANT_META[activeQuadrant];

  const handleSelectQuadrantPreset = (qId: QuadrantId) => {
    const meta = QUADRANT_META[qId];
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A8A] text-white">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                {initialData ? 'Ubah Identitas Stakeholder' : 'Tambah Identitas Stakeholder'}
              </h2>
              <p className="text-xs text-[#64748B]">
                Lengkapi profil, sikap dukungan, dan penempatan pada matriks kuadran.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C]">
              {error}
            </div>
          )}

          {/* Identity Section */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Nama Lengkap / Entitas <span className="text-[#E11D48]">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Hendra Wijaya atau Dinas Kominfo"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Jabatan / Peran
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Contoh: VP Operations"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Organisasi / Divisi
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Contoh: Direktorat Operasional"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Email (Opsional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@instansi.id"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Telepon / WhatsApp (Opsional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 812-xxxx-xxxx"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#334155]">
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
                        ? 'border-[#1E3A8A] bg-[#EFF6FF] text-[#1E3A8A] shadow-2xs'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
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
            <label className="mb-2 block text-xs font-semibold text-[#334155]">
              Sikap / Tingkat Dukungan
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(SUPPORT_META) as SupportLevel[]).map((lvl) => {
                const meta = SUPPORT_META[lvl];
                const active = support === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSupport(lvl)}
                    style={{
                      backgroundColor: active ? meta.bgHex : '#FFFFFF',
                      borderColor: active ? meta.dotHex : '#E2E8F0',
                      color: active ? meta.textHex : '#475569',
                    }}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-all hover:bg-[#F8FAFC]"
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
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#334155]">
                Penempatan di Kuadran Mapping
              </span>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setPlaced(false)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    !placed
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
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
                      ? 'bg-[#1E3A8A] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Langsung Petakan
                </button>
              </div>
            </div>

            {!placed ? (
              <p className="text-xs leading-relaxed text-[#64748B]">
                Stakeholder akan disimpan di panel kiri (<strong className="text-[#334155]">Belum Dipetakan</strong>). Anda dapat menyeret (<em>drag &amp; drop</em>) kartunya langsung ke kuadran yang diinginkan di kanvas matriks.
              </p>
            ) : (
              <div className="space-y-4">
                {/* Quick Quadrant Presets */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {QUADRANT_ORDER.map((qId) => {
                    const q = QUADRANT_META[qId];
                    const isSelected = activeQuadrant === qId;
                    return (
                      <button
                        key={qId}
                        type="button"
                        onClick={() => handleSelectQuadrantPreset(qId)}
                        style={{
                          backgroundColor: isSelected ? q.activeBgHex : '#FFFFFF',
                          borderColor: isSelected ? q.accentHex : '#E2E8F0',
                        }}
                        className="rounded-lg border p-2 text-left transition-all hover:border-[#94A3B8]"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-mono-code text-[10px] font-bold"
                            style={{ color: q.accentHex }}
                          >
                            {q.code}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#0F172A]">
                          {q.title}
                        </div>
                        <div className="text-[10px] text-[#64748B]">{q.subtitle}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Sliders */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155]">
                        Tingkat Pengaruh (Power)
                      </span>
                      <span className="font-mono-code font-semibold text-[#0F172A]">
                        {power}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={96}
                      value={power}
                      onChange={(e) => setPower(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer accent-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155]">
                        Tingkat Kepentingan (Interest)
                      </span>
                      <span className="font-mono-code font-semibold text-[#0F172A]">
                        {interest}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={96}
                      value={interest}
                      onChange={(e) => setInterest(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer accent-[#1E3A8A]"
                    />
                  </div>
                </div>

                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: activeMeta.bgHex,
                    borderColor: activeMeta.borderHex,
                  }}
                >
                  <span className="text-[#334155]">
                    Posisi Kuadran:{' '}
                    <strong style={{ color: activeMeta.accentHex }}>
                      {activeMeta.code} · {activeMeta.title} ({activeMeta.subtitle})
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
              Catatan Strategi &amp; Ekspektasi Utama
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tuliskan fokus kepentingan stakeholder, pendekatan komunikasi, atau langkah mitigasi..."
              className="w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <div>
            {initialData && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialData.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECDD3] bg-white px-3 py-2 text-xs font-semibold text-[#BE123C] transition-colors hover:bg-[#FFF1F2]"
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
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF]"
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
