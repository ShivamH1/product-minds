export const STORAGE_KEY = 'product-minds-reader-v1';
export const CHAPTER_COUNT = 40;
const validChapter = n => Number.isInteger(n) && n >= 1 && n <= CHAPTER_COUNT;
const uniqueChapters = value => Array.isArray(value) ? [...new Set(value.filter(validChapter))] : [];

export function normalizeState(raw) {
  let value = raw;
  if (typeof raw === 'string') { try { value = JSON.parse(raw); } catch { value = null; } }
  if (!value || typeof value !== 'object' || Array.isArray(value)) value = {};
  const answers = {};
  if (value.answers && typeof value.answers === 'object' && !Array.isArray(value.answers)) {
    for (const [id, answer] of Object.entries(value.answers)) {
      if (/^\d+$/.test(id) && validChapter(Number(id)) && Number.isInteger(answer) && answer >= 0 && answer <= 2) answers[id] = answer;
    }
  }
  return {
    version: 1,
    chapter: validChapter(value.chapter) ? value.chapter : 1,
    leaf: Number.isInteger(value.leaf) && value.leaf >= 0 && value.leaf <= 3 ? value.leaf : 0,
    started: value.started === true,
    bookmarks: uniqueChapters(value.bookmarks),
    completed: uniqueChapters(value.completed),
    answers
  };
}

export function pageRange(leaf, spread) { return spread ? [Math.floor(leaf / 2) * 2, Math.floor(leaf / 2) * 2 + 1] : [leaf]; }

export function movePage(state, direction, spread) {
  const size = spread ? 2 : 1;
  const leaf = spread ? Math.floor(state.leaf / 2) * 2 : state.leaf;
  const index = Math.max(0, Math.min(CHAPTER_COUNT * 4 - size, (state.chapter - 1) * 4 + leaf + direction * size));
  return { chapter: Math.floor(index / 4) + 1, leaf: index % 4 };
}

export function toggleBookmark(bookmarks, id) { return bookmarks.includes(id) ? bookmarks.filter(n => n !== id) : [...bookmarks, id]; }

export function filterChapters(chapters, query = '', part = 0, savedOnly = false, bookmarks = []) {
  const term = query.trim().toLocaleLowerCase();
  return chapters.filter(ch => (!part || Math.ceil(ch.id / 10) === Number(part)) && (!savedOnly || bookmarks.includes(ch.id)) &&
    (!term || `${ch.id} ${ch.title} ${ch.concept} ${ch.caseStudy.company} ${ch.caseStudy.title || ''}`.toLocaleLowerCase().includes(term)));
}

export function readState(storage) { try { return normalizeState(storage.getItem(STORAGE_KEY)); } catch { return normalizeState(null); } }
export function saveState(storage, state) { try { storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state))); return true; } catch { return false; } }
