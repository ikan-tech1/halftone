import { ACHIEVEMENTS } from '@halftone/state';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useAchievementsStore } from '../../stores/achievementsStore';
import { cn } from '../../utils/cn';

function formatUnlockedAt(timestamp: number | undefined): string {
  if (!timestamp) return 'Locked';
  const date = new Date(timestamp);
  return `Unlocked ${date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })}`;
}

export function AchievementsList() {
  const unlocked = useAchievementsStore((s) => s.unlocked);
  const unlockedCount = Object.keys(unlocked).length;
  const totalCount = ACHIEVEMENTS.length;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-1">
            Progress
          </p>
          <p className="font-display text-base font-semibold text-[var(--text-primary)]">
            {unlockedCount} of {totalCount} unlocked
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-32 h-1.5 rounded-full bg-[var(--bg-surface-hover)] overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                width: `${(unlockedCount / totalCount) * 100}%`,
                background: 'var(--gradient-primary)',
              }}
            />
          </div>
          <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
            {Math.round((unlockedCount / totalCount) * 100)}%
          </span>
        </div>
      </div>

      <ul
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        aria-label="Achievements"
      >
        {ACHIEVEMENTS.map((achievement, i) => {
          const unlockedAt = unlocked[achievement.id];
          const isUnlocked = Boolean(unlockedAt);
          return (
            <motion.li
              key={achievement.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
              className={cn(
                'relative overflow-hidden rounded-[var(--radius-lg)] border p-4 transition-colors',
                isUnlocked
                  ? 'border-[var(--border-hover)] bg-[var(--bg-surface)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)]/40',
              )}
            >
              {isUnlocked && (
                <span
                  className="absolute -top-10 -right-8 w-32 h-32 rounded-full blur-[60px] opacity-40 pointer-events-none"
                  style={{ background: achievement.color }}
                  aria-hidden="true"
                />
              )}
              <div className="relative flex items-start gap-3">
                <span
                  className={cn(
                    'w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl shrink-0',
                    !isUnlocked && 'grayscale opacity-50',
                  )}
                  style={{
                    background: isUnlocked
                      ? `linear-gradient(135deg, ${achievement.color}55, ${achievement.color}22)`
                      : 'var(--bg-surface-hover)',
                    border: isUnlocked
                      ? `1px solid ${achievement.color}55`
                      : '1px solid var(--border-strong)',
                  }}
                  aria-hidden="true"
                >
                  {isUnlocked ? (
                    achievement.icon
                  ) : (
                    <Lock size={18} className="text-[var(--text-tertiary)]" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'font-display text-sm font-semibold mb-0.5',
                      isUnlocked ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]',
                    )}
                  >
                    {achievement.name}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-snug mb-2">
                    {achievement.description}
                  </p>
                  <p
                    className={cn(
                      'font-mono text-[10px] uppercase tracking-wider',
                      isUnlocked ? 'text-[var(--text-secondary)]' : 'text-[var(--text-tertiary)]',
                    )}
                  >
                    {formatUnlockedAt(unlockedAt)}
                  </p>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
