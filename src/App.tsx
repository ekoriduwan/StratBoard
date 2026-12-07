import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ProjectMeta,
  SUPPORT_META,
  Stakeholder,
  StakeholderCategory,
  getInitials,
  getQuadrant,
  getQuadrantTheme,
} from './types/stakeholder';
import { DEFAULT_PROJECT_META, SAMPLE_STAKEHOLDERS } from './data/sampleData';
import { Header } from './components/Header';
import { StakeholderSidebar } from './components/StakeholderSidebar';
import { DragPreviewState, QuadrantMatrix } from './components/QuadrantMatrix';
import { InspectorDrawer } from './components/InspectorDrawer';
import { StakeholderModal } from './components/StakeholderModal';
import { ProjectMetaModal } from './components/ProjectMetaModal';
import { PdfExportModal } from './components/PdfExportModal';

const STORAGE_KEYS = {
  PROJECT: 'stratboard_project_v1',
  STAKEHOLDERS: 'stratboard_stakeholders_v1',
  THEME: 'stratboard_theme_v1',
};

function loadInitialProject(): ProjectMeta {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECT);
    if (raw) return JSON.parse(raw) as ProjectMeta;
  } catch {
    // ignore corrupted storage
  }
  return DEFAULT_PROJECT_META;
}

function loadInitialStakeholders(): Stakeholder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STAKEHOLDERS);
    if (raw) return JSON.parse(raw) as Stakeholder[];
  } catch {
    // ignore corrupted storage
  }
  return SAMPLE_STAKEHOLDERS;
}

function loadInitialTheme(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME);
    if (raw === 'dark') return true;
    if (raw === 'light') return false;
  } catch {
    // ignore storage errors
  }
  return false;
}

export default function App() {
  const [project, setProject] = useState<ProjectMeta>(loadInitialProject);
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>(
    loadInitialStakeholders
  );
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<StakeholderCategory | 'ALL'>(
    'ALL'
  );
  const [compactMode, setCompactMode] = useState(false);

  // Modals
  const [stakeholderModalOpen, setStakeholderModalOpen] = useState(false);
  const [editingStakeholder, setEditingStakeholder] = useState<Stakeholder | null>(
    null
  );
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Pointer Drag & Drop
  const matrixAreaRef = useRef<HTMLDivElement | null>(null);
  const [dragPreview, setDragPreview] = useState<DragPreviewState | null>(null);
  const dragSessionRef = useRef<{
    stakeholder: Stakeholder;
    startX: number;
    startY: number;
    started: boolean;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECT, JSON.stringify(project));
    } catch {
      // ignore storage quota errors
    }
  }, [project]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STAKEHOLDERS, JSON.stringify(stakeholders));
    } catch {
      // ignore storage quota errors
    }
  }, [stakeholders]);

  const computeMatrixCoords = useCallback((clientX: number, clientY: number) => {
    const el = matrixAreaRef.current;
    if (!el) {
      return { isOverMatrix: false, power: 50, interest: 50 };
    }
    const rect = el.getBoundingClientRect();
    const isOverMatrix =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;

    const rawX = (clientX - rect.left) / rect.width;
    const rawY = 1 - (clientY - rect.top) / rect.height;

    const clampedX = Math.max(0.04, Math.min(0.96, rawX));
    const clampedY = Math.max(0.04, Math.min(0.96, rawY));

    return {
      isOverMatrix,
      interest: Math.round(clampedX * 100),
      power: Math.round(clampedY * 100),
    };
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;

      if (!session.started) {
        const dist = Math.hypot(e.clientX - session.startX, e.clientY - session.startY);
        if (dist < 5) return;
        session.started = true;
      }

      const coords = computeMatrixCoords(e.clientX, e.clientY);
      setDragPreview({
        stakeholder: session.stakeholder,
        clientX: e.clientX,
        clientY: e.clientY,
        isOverMatrix: coords.isOverMatrix,
        previewPower: coords.power,
        previewInterest: coords.interest,
      });
    };

    const handlePointerUp = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;
      dragSessionRef.current = null;

      if (session.started) {
        const coords = computeMatrixCoords(e.clientX, e.clientY);
        if (coords.isOverMatrix || session.stakeholder.placed) {
          setStakeholders((prev) =>
            prev.map((item) =>
              item.id === session.stakeholder.id
                ? {
                    ...item,
                    placed: true,
                    power: coords.power,
                    interest: coords.interest,
                    updatedAt: new Date().toISOString(),
                  }
                : item
            )
          );
          setSelectedId(session.stakeholder.id);
        }
      }
      setDragPreview(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [computeMatrixCoords]);

  const handleStartPointerDrag = (
    e: React.PointerEvent<HTMLElement>,
    stakeholder: Stakeholder
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragSessionRef.current = {
      stakeholder,
      startX: e.clientX,
      startY: e.clientY,
      started: false,
    };
  };

  const handleSaveStakeholder = (
    data: Omit<Stakeholder, 'id' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setStakeholders((prev) =>
        prev.map((item) =>
          item.id === existingId ? { ...item, ...data, updatedAt: now } : item
        )
      );
      setSelectedId(existingId);
    } else {
      const newId = `stk-${Date.now()}`;
      const created: Stakeholder = {
        ...data,
        id: newId,
        updatedAt: now,
      };
      setStakeholders((prev) => [created, ...prev]);
      setSelectedId(newId);
    }
  };

  const handleDeleteStakeholder = (id: string) => {
    setStakeholders((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleUpdatePosition = (id: string, power: number, interest: number) => {
    setStakeholders((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              placed: true,
              power,
              interest,
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
  };

  const handleUnplace = (id: string) => {
    setStakeholders((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, placed: false, updatedAt: new Date().toISOString() } : s
      )
    );
  };

  const handleQuickPlace = (id: string) => {
    setStakeholders((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              placed: true,
              power: s.power || 70,
              interest: s.interest || 70,
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
    setSelectedId(id);
  };

  const handleLoadSampleData = () => {
    setStakeholders(SAMPLE_STAKEHOLDERS);
    setProject(DEFAULT_PROJECT_META);
    setSelectedId(null);
  };

  const handleClearAll = () => {
    if (
      window.confirm(
        'Kosongkan seluruh daftar stakeholder di kanvas ini? Anda selalu dapat memuat Contoh Data lagi.'
      )
    ) {
      setStakeholders([]);
      setSelectedId(null);
    }
  };

  const selectedStakeholder =
    stakeholders.find((s) => s.id === selectedId) ?? null;

  const placedCount = stakeholders.filter((s) => s.placed).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] transition-colors dark:bg-[#090E1A] dark:text-[#F1F5F9]">
      <Header
        project={project}
        totalCount={stakeholders.length}
        placedCount={placedCount}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        onOpenNewStakeholder={() => {
          setEditingStakeholder(null);
          setStakeholderModalOpen(true);
        }}
        onOpenProjectMeta={() => setProjectModalOpen(true)}
        onOpenExportPdf={() => setExportModalOpen(true)}
        onLoadSampleData={handleLoadSampleData}
        onClearAll={handleClearAll}
      />

      {/* Main Workspace */}
      <main className="no-print mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-start">
        {/* Left Sidebar: Stakeholder Roster & Unplaced Staging Tray */}
        <div className="w-full shrink-0 lg:sticky lg:top-[77px] lg:h-[calc(100vh-105px)] lg:w-[320px] xl:w-[340px]">
          <StakeholderSidebar
            stakeholders={stakeholders}
            selectedId={selectedId}
            draggingId={dragPreview?.stakeholder.id ?? null}
            isDark={isDark}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            onSelectStakeholder={(id) => setSelectedId(id)}
            onEditStakeholder={(s) => {
              setEditingStakeholder(s);
              setStakeholderModalOpen(true);
            }}
            onOpenNewStakeholder={() => {
              setEditingStakeholder(null);
              setStakeholderModalOpen(true);
            }}
            onQuickPlace={handleQuickPlace}
            onStartPointerDrag={handleStartPointerDrag}
          />
        </div>

        {/* Center Canvas: Interactive 2x2 Quadrant Matrix */}
        <div className="min-w-0 flex-1">
          <QuadrantMatrix
            stakeholders={stakeholders}
            selectedId={selectedId}
            isDark={isDark}
            categoryFilter={categoryFilter}
            compactMode={compactMode}
            onToggleCompactMode={() => setCompactMode((v) => !v)}
            matrixAreaRef={matrixAreaRef}
            dragPreview={dragPreview}
            onSelectStakeholder={(id) => setSelectedId(id)}
            onStartPointerDrag={handleStartPointerDrag}
          />
        </div>

        {/* Right Inspector Drawer (when a stakeholder is selected) */}
        {selectedStakeholder && (
          <div className="w-full shrink-0 lg:sticky lg:top-[77px] lg:w-[300px] xl:w-[320px]">
            <InspectorDrawer
              stakeholder={selectedStakeholder}
              isDark={isDark}
              onClose={() => setSelectedId(null)}
              onEdit={(s) => {
                setEditingStakeholder(s);
                setStakeholderModalOpen(true);
              }}
              onUpdatePosition={handleUpdatePosition}
              onUnplace={handleUnplace}
              onDelete={handleDeleteStakeholder}
            />
          </div>
        )}
      </main>

      {/* Floating Drag Ghost */}
      {dragPreview && (
        <div
          className="no-print pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 select-none"
          style={{
            left: dragPreview.clientX,
            top: dragPreview.clientY,
          }}
        >
          <div className="w-[180px] rounded-xl border-2 border-[#2563EB] bg-white p-2.5 shadow-2xl ring-4 ring-[#2563EB]/15 dark:border-[#60A5FA] dark:bg-[#1E293B] dark:ring-[#60A5FA]/20">
            <div className="flex items-center gap-2">
              <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] font-display text-[11px] font-bold text-white dark:bg-[#334155]">
                {getInitials(dragPreview.stakeholder.name)}
                <span
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-[#1E293B]"
                  style={{
                    backgroundColor:
                      SUPPORT_META[dragPreview.stakeholder.support].dotHex,
                  }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {dragPreview.stakeholder.name}
                </p>
                <p className="truncate text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                  {dragPreview.stakeholder.role}
                </p>
              </div>
            </div>
            {dragPreview.isOverMatrix && (
              <div
                className="mt-1.5 flex items-center justify-between rounded-md px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: getQuadrantTheme(
                    getQuadrant(
                      dragPreview.previewPower,
                      dragPreview.previewInterest
                    ),
                    isDark
                  ).badgeBg,
                  color: getQuadrantTheme(
                    getQuadrant(
                      dragPreview.previewPower,
                      dragPreview.previewInterest
                    ),
                    isDark
                  ).badgeText,
                }}
              >
                <span>
                  {
                    getQuadrantTheme(
                      getQuadrant(
                        dragPreview.previewPower,
                        dragPreview.previewInterest
                      ),
                      isDark
                    ).title
                  }
                </span>
                <span className="font-mono-code">
                  P{dragPreview.previewPower}·I{dragPreview.previewInterest}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <StakeholderModal
        isOpen={stakeholderModalOpen}
        isDark={isDark}
        initialData={editingStakeholder}
        onClose={() => setStakeholderModalOpen(false)}
        onSave={handleSaveStakeholder}
        onDelete={handleDeleteStakeholder}
      />

      <ProjectMetaModal
        isOpen={projectModalOpen}
        project={project}
        onClose={() => setProjectModalOpen(false)}
        onSave={setProject}
      />

      <PdfExportModal
        isOpen={exportModalOpen}
        project={project}
        stakeholders={stakeholders}
        onClose={() => setExportModalOpen(false)}
      />
    </div>
  );
}
