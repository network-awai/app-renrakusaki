// Opens the durable journal of this app, and takes over the snapshot older versions kept in localStorage.
import { journalOfSnapshot } from "../osdk/generatedEngine.js";
import { openJournal, type JournalStorage } from "./journal.js";

export const SNAPSHOT_KEY = "network.awai.renrakusaki.react.v1";
export const JOURNAL_KEY = "network.awai.renrakusaki:ontology-journal";
type Invoke = NonNullable<Parameters<typeof openJournal>[2]>;

/** Undefined without Tauri (a plain browser): the snapshot in localStorage stays the only copy there. */
export async function openStore(local: Parameters<typeof openJournal>[1], invoke: Invoke | undefined): Promise<JournalStorage | undefined> {
  if (!invoke) return undefined;
  const opened = await openJournal(JOURNAL_KEY, local, invoke);
  const snapshot = local.getItem(SNAPSHOT_KEY);
  if (opened.storage.getItem(JOURNAL_KEY) !== null || !snapshot) return opened;
  // Taken over once, as the first entry of the journal. The snapshot itself stays where it is.
  const journal = journalOfSnapshot(snapshot, new Date().toISOString());
  // The engine reports text that is no journal as unreadable and refuses writes.
  if (journal === null) return { ...opened, storage: { getItem: () => snapshot, setItem: () => undefined } };
  // If this write fails, the next save writes the whole journal again and reports its own failure.
  await opened.saveDurably?.(journal).catch(() => undefined);
  opened.storage.setItem(JOURNAL_KEY, journal);
  return opened;
}
