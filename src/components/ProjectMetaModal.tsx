import React, { useEffect, useState } from 'react';
import { X, Briefcase, Save } from 'lucide-react';
import { ProjectMeta } from '../types/stakeholder';

interface ProjectMetaModalProps {
  isOpen: boolean;
  project: ProjectMeta;
  onClose: () => void;
  onSave: (meta: ProjectMeta) => void;
}

export const ProjectMetaModal: React.FC<ProjectMetaModalProps> = ({
  isOpen,
  project,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<ProjectMeta>(project);

  useEffect(() => {
    if (isOpen) {
      setForm(project);
    }
  }, [isOpen, project]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title: form.title.trim() || 'Inisiatif Strategis',
      organization: form.organization.trim() || '-',
      strategist: form.strategist.trim() || 'Strategist',
      period: form.period.trim() || '2026',
      objective: form.objective.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl dark:border-[#1E293B] dark:bg-[#0F172A]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-white dark:bg-[#1E293B]">
              <Briefcase className="h-4 w-4 text-[#60A5FA]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Informasi Proyek &amp; Header PDF
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Detail ini akan ditampilkan di header aplikasi dan laporan printout PDF.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Nama Proyek / Inisiatif Strategis
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Unit / Organisasi
              </label>
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Periode
              </label>
              <input
                type="text"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Disusun Oleh (Strategist / Tim)
            </label>
            <input
              type="text"
              value={form.strategist}
              onChange={(e) => setForm({ ...form, strategist: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
              Tujuan Pemetaan (Ringkasan Eksekutif)
            </label>
            <textarea
              rows={3}
              value={form.objective}
              onChange={(e) => setForm({ ...form, objective: e.target.value })}
              className="w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-[#334155]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              <Save className="h-3.5 w-3.5" />
              Simpan Info Proyek
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
