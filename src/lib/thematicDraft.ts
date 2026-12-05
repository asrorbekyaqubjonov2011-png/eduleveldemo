interface DraftQuestion {
  id: string;
  options: unknown[];
}

export interface ThematicDraftState {
  answers: Record<string, number>;
  currentQIndex: number;
  submissionId: string;
}

interface StoredThematicDraft extends ThematicDraftState {
  version: 1;
  userId: string;
  packId: string;
  updatedAt: number;
}

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const SUBMISSION_ID = /^[a-z0-9-]{8,80}$/i;

export const thematicDraftKey = (userId: string, packId: string) =>
  `edulevel:thematic:v1:${encodeURIComponent(userId)}:${encodeURIComponent(packId)}`;

export function parseThematicDraft(
  raw: string | null,
  userId: string,
  packId: string,
  questions: DraftQuestion[],
  nowMs = Date.now()
): ThematicDraftState | null {
  if (!raw || !userId || !packId || !questions.length) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredThematicDraft>;
    if (parsed.version !== 1 || parsed.userId !== userId || parsed.packId !== packId) return null;
    if (typeof parsed.updatedAt !== 'number' || parsed.updatedAt > nowMs || nowMs - parsed.updatedAt > MAX_AGE_MS) return null;
    if (typeof parsed.submissionId !== 'string' || !SUBMISSION_ID.test(parsed.submissionId)) return null;
    if (!parsed.answers || typeof parsed.answers !== 'object' || Array.isArray(parsed.answers)) return null;
    const allowed = new Map(questions.map((question) => [question.id, question.options.length]));
    const answers: Record<string, number> = {};
    for (const [questionId, answer] of Object.entries(parsed.answers)) {
      const optionCount = allowed.get(questionId);
      if (optionCount === undefined || !Number.isInteger(answer) || answer < 0 || answer >= optionCount) return null;
      answers[questionId] = answer;
    }
    const currentQIndex = Number.isInteger(parsed.currentQIndex)
      ? Math.min(Math.max(Number(parsed.currentQIndex), 0), questions.length - 1)
      : 0;
    return { answers, currentQIndex, submissionId: parsed.submissionId };
  } catch {
    return null;
  }
}

export function serializeThematicDraft(
  userId: string,
  packId: string,
  state: ThematicDraftState,
  nowMs = Date.now()
) {
  const draft: StoredThematicDraft = { version: 1, userId, packId, updatedAt: nowMs, ...state };
  return JSON.stringify(draft);
}

