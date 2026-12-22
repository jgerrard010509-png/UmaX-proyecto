import { useState } from 'react';
import {
  Check,
  Globe,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import type { UniverseSummary } from '../types/social';

interface UniverseSwitcherModalProps {
  universes: UniverseSummary[];
  activeUniverseId: string | null;
  onSwitchUniverse: (id: string) => void;
  onCreateUniverse: (name: string) => void;
  onRenameUniverse: (id: string, name: string) => void;
  onResetUniverse: (id: string) => void;
  onDeleteUniverse: (id: string) => void;
  onClose: () => void;
}

export function UniverseSwitcherModal({
  universes,
  activeUniverseId,
  onSwitchUniverse,
  onCreateUniverse,
  onRenameUniverse,
  onResetUniverse,
  onDeleteUniverse,
  onClose,
}: UniverseSwitcherModalProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'reset';
    universe: UniverseSummary;
  } | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newName.trim() || `Universe ${universes.length + 1}`;
    onCreateUniverse(label);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Manage Universes"
    >
      <div
        className="w-full max-w-[520px] max-h-[85vh] rounded-3xl bg-white dark:bg-[#0E1013] border border-[#EFF3F4] dark:border-[#2F3336] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-[#1D9BF0]" />
            <div>
              <h2 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white leading-tight">
                Universes
              </h2>
              <p className="text-[12px] text-[#536471] dark:text-[#8B98A5]">
                Each universe has completely independent timelines, DMs, bonds & memories.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] text-[#536471]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Create new universe */}
        <form
          onSubmit={handleCreate}
          className="px-5 py-3.5 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={48}
            placeholder={`New universe name (e.g. Universe ${universes.length + 1})`}
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#EFF3F4] dark:bg-[#16181C] text-[13.5px] text-[#0F1419] dark:text-white placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
          />
          <button
            type="submit"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create
          </button>
        </form>

        {/* Universe list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
          {universes.map((u) => {
            const isActive = u.id === activeUniverseId;
            const starter = u.starterCharId ? CHARACTER_BY_ID[u.starterCharId] : undefined;
            const isEditing = editingId === u.id;

            return (
              <div
                key={u.id}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  isActive
                    ? 'border-[#1D9BF0] bg-[#1D9BF0]/[0.06]'
                    : 'border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#15181C]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (editingName.trim()) {
                            onRenameUniverse(u.id, editingName.trim());
                          }
                          setEditingId(null);
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          maxLength={48}
                          autoFocus
                          className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-white dark:bg-black border border-[#1D9BF0] text-[14px] font-bold text-[#0F1419] dark:text-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="p-1.5 rounded-lg bg-[#1D9BF0] text-white"
                          aria-label="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[15px] font-extrabold text-[#0F1419] dark:text-white truncate">
                          {u.name}
                        </span>
                        {isActive && (
                          <span className="text-[11px] font-bold text-[#1D9BF0]">
                            Active
                          </span>
                        )}
                      </div>
                    )}
                    <div className="mt-1 text-[12px] text-[#536471] dark:text-[#8B98A5] flex items-center gap-2 flex-wrap">
                      <span>Day {u.dayNumber}</span>
                      <span>·</span>
                      <span>{u.postCount} posts</span>
                      <span>·</span>
                      <span>{u.dmThreadCount} DMs</span>
                      <span>·</span>
                      <span>{u.bondCount} bonds</span>
                      {starter && (
                        <>
                          <span>·</span>
                          <span>Starter: {starter.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                  {!isActive ? (
                    <button
                      type="button"
                      onClick={() => onSwitchUniverse(u.id)}
                      className="px-3.5 py-1.5 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[12px] font-bold hover:opacity-90 transition-opacity"
                    >
                      Switch here
                    </button>
                  ) : (
                    <span className="text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5]">
                      Currently open
                    </span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(u.id);
                        setEditingName(u.name);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold text-[#536471] dark:text-[#8B98A5] hover:bg-[#EFF3F4] dark:hover:bg-[#22252A]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ type: 'reset', universe: u })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                    {universes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ type: 'delete', universe: u })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* In-app confirm modal for Reset / Delete */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-[85] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-3xl bg-white dark:bg-[#14161A] border border-[#EFF3F4] dark:border-[#2F3336] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[17px] font-extrabold text-[#0F1419] dark:text-white">
              {confirmAction.type === 'delete'
                ? `Delete "${confirmAction.universe.name}"?`
                : `Reset "${confirmAction.universe.name}"?`}
            </h3>
            <p className="text-[13px] text-[#536471] dark:text-[#8B98A5] leading-snug">
              {confirmAction.type === 'delete'
                ? 'This will permanently delete this universe’s timeline, DMs, bonds, and memories. Your other universes will not be affected.'
                : 'This will reset only this universe back to a fresh randomized Day 1. Your other universes will stay untouched.'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[13px] font-bold text-[#0F1419] dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction.type === 'delete') {
                    onDeleteUniverse(confirmAction.universe.id);
                  } else {
                    onResetUniverse(confirmAction.universe.id);
                  }
                  setConfirmAction(null);
                }}
                className={`px-4 py-2 rounded-full text-white text-[13px] font-bold ${
                  confirmAction.type === 'delete'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {confirmAction.type === 'delete' ? 'Delete universe' : 'Reset universe'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
