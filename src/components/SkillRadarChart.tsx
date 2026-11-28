import React from 'react';
import { AlertTriangle, Wrench } from 'lucide-react';
import { PLACEMENT_CATEGORY_META } from '../data/placementTest';
import type { PlacementCategory } from '../types';

interface SkillRadarChartProps {
  categoryBreakdown: Record<
    PlacementCategory,
    { correct: number; total: number }
  >;
  onDrillCategory?: (category: PlacementCategory) => void;
}

const CATEGORIES: PlacementCategory[] = [
  'grammar_trap',
  'vocab_nuance',
  'error_spot',
  'collocation',
  'context_cloze',
];

export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({
  categoryBreakdown,
  onDrillCategory,
}) => {
  const cx = 130;
  const cy = 115;
  const maxR = 72;

  const scores = CATEGORIES.map((cat) => {
    const stat = categoryBreakdown[cat];
    const pct =
      stat && stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
    return { cat, pct, stat };
  });

  const weakest = [...scores].sort((a, b) => a.pct - b.pct)[0];

  const pointFor = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / CATEGORIES.length;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const polygonPoints = scores
    .map((s, idx) => {
      const p = pointFor(idx, Math.max(0.08, s.pct / 100));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Skill Radar 5 มิติ & Weakest Link
        </div>
        {weakest && (
          <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[11px] font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            จุดอ่อน: {PLACEMENT_CATEGORY_META[weakest.cat].labelTh} ({weakest.pct}%)
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <svg
          viewBox="0 0 260 230"
          className="w-56 h-48 shrink-0 overflow-visible"
          role="img"
          aria-label="Skill Radar Chart"
        >
          {[0.25, 0.5, 0.75, 1].map((ring) => {
            const ringPts = CATEGORIES.map((_, idx) => {
              const p = pointFor(idx, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={ring}
                points={ringPts}
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-700"
                strokeWidth={1}
              />
            );
          })}

          {CATEGORIES.map((cat, idx) => {
            const end = pointFor(idx, 1);
            const labelPos = pointFor(idx, 1.24);
            return (
              <g key={cat}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={end.x}
                  y2={end.y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-700"
                  strokeWidth={1}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[9px] font-semibold"
                >
                  {PLACEMENT_CATEGORY_META[cat].label}
                </text>
              </g>
            );
          })}

          <polygon
            points={polygonPoints}
            className="fill-amber-500/25 stroke-amber-500"
            strokeWidth={2}
          />

          {scores.map((s, idx) => {
            const p = pointFor(idx, Math.max(0.08, s.pct / 100));
            return (
              <circle
                key={s.cat}
                cx={p.x}
                cy={p.y}
                r={3.5}
                className="fill-amber-600 dark:fill-amber-400"
              />
            );
          })}
        </svg>

        <div className="flex-1 w-full space-y-2">
          {scores.map((s) => (
            <div
              key={s.cat}
              className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60"
            >
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {PLACEMENT_CATEGORY_META[s.cat].labelTh}
              </span>
              <span className="font-bold text-slate-900 dark:text-white">
                {s.stat ? `${s.stat.correct}/${s.stat.total}` : '0/0'} ({s.pct}
                %)
              </span>
            </div>
          ))}

          {onDrillCategory && weakest && (
            <button
              type="button"
              onClick={() => onDrillCategory(weakest.cat)}
              className="w-full mt-2 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Wrench className="w-3.5 h-3.5" />
              ลุยซ่อมจุดอ่อน ({PLACEMENT_CATEGORY_META[weakest.cat].labelTh}) 10 ข้อทันที
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
