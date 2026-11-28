import type { SavedVocab, VocabItem } from '../types';

export function createSavedVocab(item: VocabItem): SavedVocab {
  const now = new Date().toISOString();
  return {
    ...item,
    savedAt: now,
    favorite: false,
    srsInterval: 0,
    srsEase: 2.5,
    srsReps: 0,
    nextReviewAt: now, // Due immediately for first review
  };
}

/**
 * SM-2 Spaced Repetition update
 * quality: 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
 */
export function reviewVocabSRS(
  vocab: SavedVocab,
  quality: 1 | 2 | 3 | 4
): SavedVocab {
  const now = new Date();
  let { srsInterval, srsEase, srsReps } = vocab;

  if (quality === 1) {
    srsReps = 0;
    srsInterval = 0; // Review again today/tomorrow
  } else {
    if (srsReps === 0) {
      srsInterval = 1;
    } else if (srsReps === 1) {
      srsInterval = 6;
    } else {
      srsInterval = Math.round(srsInterval * srsEase);
    }
    srsReps += 1;

    if (quality === 2) {
      srsInterval = Math.max(1, Math.round(srsInterval * 0.8));
      srsEase = Math.max(1.3, srsEase - 0.15);
    } else if (quality === 4) {
      srsInterval = Math.round(srsInterval * 1.3);
      srsEase = srsEase + 0.15;
    }
  }

  const next = new Date(now);
  next.setDate(next.getDate() + (srsInterval === 0 ? 0 : srsInterval));
  if (srsInterval === 0) {
    next.setMinutes(next.getMinutes() + 10); // 10 minutes for "Again"
  }

  return {
    ...vocab,
    srsInterval,
    srsEase,
    srsReps,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: next.toISOString(),
  };
}

export function isVocabDue(vocab: SavedVocab): boolean {
  return new Date(vocab.nextReviewAt).getTime() <= Date.now();
}
