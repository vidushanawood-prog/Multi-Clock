import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Leaf,
  Moon,
  Plus,
  RotateCcw,
  Sparkles,
  Sprout,
  Square,
  Sun,
  Trash2,
  Trees,
} from 'lucide-react';
import { BOTANICAL_PLANTS, getPlantOfTheDay } from '../data/botanical';

const SPROUT_STORAGE_KEY = 'meridian_sprout_tracker_v1';
const CHECKLIST_STORAGE_KEY = 'meridian_plant_care_checklist_v1';

interface SproutProgress {
  waterings: number;
  treesGrown: number;
  lastWateredAt: string | null;
}

type CarePeriod = 'Morning' | 'Evening';

interface CareTask {
  id: string;
  period: CarePeriod;
  label: string;
  done: boolean;
  custom?: boolean;
}

const DEFAULT_CARE_TASKS: CareTask[] = [
  {
    id: 'care-morning-moisture',
    period: 'Morning',
    label: 'Check topsoil moisture & water thirsty herbs',
    done: false,
  },
  {
    id: 'care-morning-mist',
    period: 'Morning',
    label: 'Mist humid tropical & fern leaves in soft light',
    done: false,
  },
  {
    id: 'care-evening-rotate',
    period: 'Evening',
    label: 'Rotate indoor pots & clear fallen dried leaves',
    done: false,
  },
  {
    id: 'care-evening-buds',
    period: 'Evening',
    label: 'Inspect new shoots, buds & compost mulch layer',
    done: false,
  },
];

const GROWTH_STAGES = [
  { name: 'Seed', minWaterings: 0, note: 'Dormant seed resting in warm, moist humus.' },
  { name: 'Sprout', minWaterings: 1, note: 'First tender cotyledons reaching for sunlight.' },
  { name: 'Sapling', minWaterings: 3, note: 'Woody stem strengthening with fresh true leaves.' },
  { name: 'Tree', minWaterings: 6, note: 'Mature canopy absorbing carbon & cooling the air.' },
] as const;

function loadSproutProgress(): SproutProgress {
  try {
    const raw = localStorage.getItem(SPROUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SproutProgress>;
      return {
        waterings: typeof parsed.waterings === 'number' && parsed.waterings >= 0 ? parsed.waterings : 1,
        treesGrown:
          typeof parsed.treesGrown === 'number' && parsed.treesGrown >= 0 ? parsed.treesGrown : 0,
        lastWateredAt: typeof parsed.lastWateredAt === 'string' ? parsed.lastWateredAt : null,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { waterings: 1, treesGrown: 0, lastWateredAt: null };
}

function loadCareTasks(): CareTask[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CareTask[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.label === 'string' &&
            (item.period === 'Morning' || item.period === 'Evening')
        );
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_CARE_TASKS;
}

export const BotanicalSanctuarySection: React.FC = () => {
  const daily = getPlantOfTheDay();
  const [plantIndex, setPlantIndex] = useState<number>(daily.index);
  const [sprout, setSprout] = useState<SproutProgress>(loadSproutProgress);
  const [tasks, setTasks] = useState<CareTask[]>(loadCareTasks);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPeriod, setNewTaskPeriod] = useState<CarePeriod>('Morning');

  useEffect(() => {
    try {
      localStorage.setItem(SPROUT_STORAGE_KEY, JSON.stringify(sprout));
    } catch {
      // Ignore storage errors
    }
  }, [sprout]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [tasks]);

  const featuredPlant = BOTANICAL_PLANTS[plantIndex] || daily.plant;
  const isDailyFeatured = plantIndex === daily.index;

  const cycleProgress = sprout.waterings % 7; // 0..6 within current tree cycle; 6 = Mature Tree
  const stageIdx =
    cycleProgress >= 6 ? 3 : cycleProgress >= 3 ? 2 : cycleProgress >= 1 ? 1 : 0;
  const activeStage = GROWTH_STAGES[stageIdx];
  const progressPct = Math.min(100, Math.round((cycleProgress / 6) * 100));

  const handleWaterOrPlant = () => {
    setSprout((prev) => {
      const nextCycle = (prev.waterings % 7) + 1;
      const reachedMatureNow = nextCycle === 6;
      if (prev.waterings % 7 === 6) {
        // Start a fresh seed cycle after reaching Tree maturity
        return {
          waterings: prev.waterings + 1,
          treesGrown: prev.treesGrown,
          lastWateredAt: new Date().toISOString(),
        };
      }
      return {
        waterings: prev.waterings + 1,
        treesGrown: reachedMatureNow ? prev.treesGrown + 1 : prev.treesGrown,
        lastWateredAt: new Date().toISOString(),
      };
    });
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newTaskText.trim();
    if (!label) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `care-custom-${Date.now()}`,
        period: newTaskPeriod,
        label,
        done: false,
        custom: true,
      },
    ]);
    setNewTaskText('');
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleResetDayChecklist = () => {
    setTasks((prev) => prev.map((t) => ({ ...t, done: false })));
  };

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <section
      aria-label="Botanical Sanctuary & Plant Care"
      className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* 1. Plant of the Day Card */}
      <article className="flex flex-col justify-between rounded-2xl border border-emerald-400/24 bg-[#071a10]/84 p-5 text-emerald-50 shadow-[0_12px_34px_-14px_rgba(6,78,59,0.5)] backdrop-blur-xl">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/18 text-lime-300">
                <Leaf className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/90">
                  {isDailyFeatured ? 'Plant of the Day' : 'Botanical Spotlight'}
                </p>
                <p className="text-[11px] text-emerald-200/70">{featuredPlant.origin}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setPlantIndex(
                    (i) => (i - 1 + BOTANICAL_PLANTS.length) % BOTANICAL_PLANTS.length
                  )
                }
                aria-label="Previous plant"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-950/60 text-emerald-200 transition-colors hover:border-emerald-400/50 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPlantIndex((i) => (i + 1) % BOTANICAL_PLANTS.length)}
                aria-label="Next plant"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-950/60 text-emerald-200 transition-colors hover:border-emerald-400/50 hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-3.5">
            <h2 className="text-lg font-bold tracking-tight text-white">
              {featuredPlant.commonName}
            </h2>
            <p className="text-xs italic text-lime-200/85">{featuredPlant.botanicalName}</p>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-emerald-100/90">
            {featuredPlant.ecologicalBenefit}
          </p>
        </div>

        <div className="mt-4 space-y-2.5 border-t border-emerald-500/18 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-950/60 px-2 py-0.5 text-emerald-200">
              <Sun className="h-3 w-3 text-amber-300" aria-hidden="true" />
              {featuredPlant.sunlight}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-teal-400/25 bg-teal-950/50 px-2 py-0.5 text-teal-200">
              <Droplets className="h-3 w-3 text-teal-300" aria-hidden="true" />
              {featuredPlant.watering}
            </span>
          </div>
          <p className="rounded-xl border border-emerald-500/18 bg-[#05120b]/85 px-3 py-2 text-[11px] leading-relaxed text-emerald-200/85">
            <strong className="font-semibold text-emerald-300">Care tip:</strong>{' '}
            {featuredPlant.careTip}
          </p>
        </div>
      </article>

      {/* 2. Virtual Sprout Growth Meter (localStorage) */}
      <article className="flex flex-col justify-between rounded-2xl border border-emerald-400/24 bg-[#071a10]/84 p-5 text-emerald-50 shadow-[0_12px_34px_-14px_rgba(6,78,59,0.5)] backdrop-blur-xl">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-lime-400/35 bg-lime-500/15 text-lime-300">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-lime-300/90">
                  Virtual Sprout Meter
                </p>
                <p className="text-[11px] text-emerald-200/70">Saved locally in your browser</p>
              </div>
            </div>

            <span className="tabular-clock rounded-lg border border-emerald-400/25 bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
              {sprout.treesGrown} {sprout.treesGrown === 1 ? 'Tree' : 'Trees'}
            </span>
          </div>

          {/* Visual Stage Tracker */}
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-[#05120b]/85 p-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-lime-500/10 text-lime-300">
              {stageIdx === 3 ? (
                <Trees className="h-6 w-6" aria-hidden="true" />
              ) : stageIdx >= 1 ? (
                <Sprout className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-white">{activeStage.name}</h2>
                <span className="tabular-clock text-xs font-semibold text-lime-300">
                  {sprout.waterings} waterings
                </span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-emerald-200/80">
                {activeStage.note}
              </p>
            </div>
          </div>

          {/* 4-Step Stage Bar */}
          <div className="mt-4 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-400 transition-all duration-300"
                style={{ width: `${Math.max(8, progressPct)}%` }}
              />
            </div>
            <div className="grid grid-cols-4 gap-1 text-center text-[11px]">
              {GROWTH_STAGES.map((stage, idx) => {
                const reached = idx <= stageIdx;
                return (
                  <span
                    key={stage.name}
                    className={`rounded-md py-0.5 font-medium ${
                      idx === stageIdx
                        ? 'bg-emerald-500/25 font-semibold text-lime-200'
                        : reached
                          ? 'text-emerald-300'
                          : 'text-emerald-200/45'
                    }`}
                  >
                    {stage.name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-emerald-500/18 pt-3">
          <button
            type="button"
            onClick={handleWaterOrPlant}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(16,185,129,0.34)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{stageIdx === 3 ? 'Plant New Seed' : 'Water / Plant Today'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSprout({ waterings: 0, treesGrown: 0, lastWateredAt: null })}
            title="Reset sprout tracker"
            aria-label="Reset sprout tracker"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-950/55 text-emerald-200 transition-colors hover:border-emerald-400/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </article>

      {/* 3. Plant Watering / Care Checklist (localStorage) */}
      <article className="flex flex-col justify-between rounded-2xl border border-emerald-400/24 bg-[#071a10]/84 p-5 text-emerald-50 shadow-[0_12px_34px_-14px_rgba(6,78,59,0.5)] backdrop-blur-xl">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-300/90">
                Watering &amp; Care Checklist
              </p>
              <h2 className="mt-0.5 text-sm font-bold text-white">Morning &amp; Evening Routine</h2>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="tabular-clock rounded-lg border border-emerald-400/25 bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                {doneCount}/{tasks.length}
              </span>
              <button
                type="button"
                onClick={handleResetDayChecklist}
                title="Uncheck all tasks for a new day"
                aria-label="Reset daily plant care checklist"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-950/60 text-emerald-200 transition-colors hover:border-emerald-400/50 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ul className="mt-3 max-h-44 space-y-1.5 overflow-y-auto pr-0.5">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-emerald-500/18 bg-[#05120b]/85 px-2.5 py-2"
              >
                <button
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  className="flex min-w-0 flex-1 items-start gap-2 text-left"
                >
                  {task.done ? (
                    <CheckSquare
                      className="mt-0.5 h-4 w-4 shrink-0 text-lime-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/70"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="mr-1.5 inline-flex items-center gap-0.5 rounded border border-emerald-500/25 bg-emerald-950/70 px-1.5 py-0 text-[10px] font-semibold text-emerald-200">
                      {task.period === 'Morning' ? (
                        <Sun className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                      ) : (
                        <Moon className="h-2.5 w-2.5 text-teal-300" aria-hidden="true" />
                      )}
                      {task.period}
                    </span>
                    <span
                      className={`text-xs leading-snug ${
                        task.done ? 'text-emerald-200/45 line-through' : 'text-emerald-50'
                      }`}
                    >
                      {task.label}
                    </span>
                  </span>
                </button>
                {task.custom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Remove ${task.label}`}
                    className="mt-0.5 shrink-0 text-emerald-300/60 transition-colors hover:text-amber-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <form
          onSubmit={handleAddTask}
          className="mt-3 flex items-center gap-1.5 border-t border-emerald-500/18 pt-3"
        >
          <select
            value={newTaskPeriod}
            onChange={(e) => setNewTaskPeriod(e.target.value as CarePeriod)}
            aria-label="Care time of day"
            className="h-8 rounded-lg border border-emerald-500/25 bg-[#05120b] px-2 text-[11px] font-medium text-emerald-100 focus:border-emerald-400 focus:outline-none"
          >
            <option value="Morning">AM</option>
            <option value="Evening">PM</option>
          </select>
          <input
            type="text"
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            placeholder="Add plant care note..."
            aria-label="New plant care note"
            className="h-8 min-w-0 flex-1 rounded-lg border border-emerald-500/25 bg-[#05120b] px-2.5 text-xs text-white placeholder:text-emerald-200/45 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Add care task"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      </article>
    </section>
  );
};
