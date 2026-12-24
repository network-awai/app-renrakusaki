import { useMemo, useState } from "react";
import { useOsdkObjects } from "@osdk/react";
import { ActionButton, Dialog, SkeletonBar } from "@osdk/react-components/primitives";
import { Button, Card, Container, Field, Heading, Navigation, SearchField, Stack, Status } from "@awai/ui/react";
import { ContactIdentity, createContactIdentity } from "@renrakusaki/osdk";
import { useAction, useAwai, newId, nowIso } from "./awai-osdk/osdk.js";
import { STORED_DATA_UNREADABLE } from "./osdk/generatedEngine.js";

export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";
export interface RenrakusakiScreenProps { forcedState?: ScreenState }
const COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "連絡先を読み込んでいます。", detail: "読み込みが終わるまで、値は表示しません。" },
  empty: { title: "連絡先はまだありません。", detail: "最初の項目を作ると、ここに表示されます。" },
  denied: { title: "連絡先を表示できません。", detail: "この端末では、連絡先を見る許可がありません。" },
  error: { title: "連絡先を読み込めませんでした。", detail: "通信をやり直してください。" },
  stale: { title: "連絡先が古い可能性があります。", detail: "読み込み済みの内容は残していますが、最新とは確認できません。" },
  unknown: { title: "連絡先の状態を確認できません。", detail: "値が未確認のため、件数や内容を表示しません。" },
};
const stateFromError = (error: unknown): ScreenState => {
  const status = (error as { status?: number; code?: string } | null)?.status;
  const code = (error as { code?: string } | null)?.code;
  if (status === 401 || status === 403 || code === "PERMISSION_DENIED" || code === "DENIED") return "denied";
  if (status === 503 || status === 504 || code === "STALE") return "stale";
  if (status === 502 || code === "UNKNOWN") return "unknown";
  return "error";
};
const actionParams = (params: Record<string, unknown>) => ({ ...params, egressPermitted: false, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: "governed", governanceStatus: "recorded" });

export function RenrakusakiScreen({ forcedState }: RenrakusakiScreenProps) { return forcedState ? <StateView state={forcedState} /> : <Workspace />; }
function StateView({ state }: { state: ScreenState }) {
  const copy = COPY[state];
  return <Container className="renrakusakiscreen-shell awai-native-host" data-state={state}><Stack><Heading level={1}>連絡先</Heading><Status>{state}</Status><Card><Heading level={2}>{copy.title}</Heading><p>{copy.detail}</p>{state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}{state === "error" ? <Button onClick={() => window.location.reload()}>再読み込み</Button> : null}</Card></Stack></Container>;
}
function Workspace() {
  const { engine } = useAwai();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [failed, setFailed] = useState(false);
  const { data, isLoading, error, refetch } = useOsdkObjects(ContactIdentity, { pageSize: 200 });
  const state: ScreenState | "ready" = engine.journalUnreadable ? "error" : isLoading ? "loading" : error ? stateFromError(error) : data && data.length === 0 ? "empty" : "ready";
  const inSearch = (displayName: unknown) => !query.trim() || String(displayName ?? "").toLowerCase().includes(query.trim().toLowerCase());
  const rows = useMemo(() => (data ?? []).filter((row) => inSearch(row.displayName)), [data, query]);
  const selected = rows.find((row) => row.entityId === selectedId) ?? rows[0];
  const create = useAction(createContactIdentity);
  function openDialog() {
    setName("");
    setFailed(false);
    setCreating(true);
  }
  async function createItem() {
    const displayName = name.trim();
    if (!displayName) return;
    setFailed(false);
    const entityId = newId("item");
    const params: Record<string, unknown> = { entityId, displayName, isActive: true, trustLevel: 1, createdAt: nowIso(), updatedAt: nowIso() };
    if (!(await create.run(actionParams(params), "新しい連絡先を作成しました。"))) return setFailed(true);
    if (!inSearch(displayName)) setQuery(""); // a search that hides the new contact would look like a lost one
    setSelectedId(entityId);
    setCreating(false);
  }
  return <Container className="renrakusakiscreen-shell awai-native-host" data-state={state}><Stack><Heading level={1}>連絡先</Heading><Status>{state}</Status>{state === "empty" ? <Card><Heading level={2}>{COPY.empty.title}</Heading><p>{COPY.empty.detail}</p><ActionButton variant="primary" onClick={openDialog}>新しい連絡先</ActionButton></Card> : null}{state === "stale" || state === "unknown" ? <Card><p>{COPY[state].detail}</p><Button onClick={() => void refetch()}>再読み込み</Button></Card> : null}<SearchField id="app-search" label="連絡先を検索" value={query} onInput={(event) => setQuery((event.target as HTMLInputElement).value)} /><div className="app-toolbar"><ActionButton variant="primary" onClick={openDialog} disabled={create.isPending}>新しい連絡先</ActionButton><Button variant="text" onClick={() => void refetch()}>再読み込み</Button></div><div className="app-layout"><Card className="app-list"><Heading level={2}>連絡先一覧</Heading>{state === "loading" ? <SkeletonBar width="100%" height={20} /> : null}<ul>{rows.map((row) => <li key={row.entityId}><button type="button" aria-current={row.entityId === selected?.entityId ? "page" : undefined} onClick={() => setSelectedId(row.entityId)}><strong>{String(row.displayName ?? "未確認")}</strong><span>{String(row.trustLevel ?? "未確認")}</span></button></li>)}</ul></Card><Card className="app-detail"><Heading level={2}>連絡先の詳細</Heading>{selected ? <><p>{String(selected.displayName ?? "未確認")}</p><p>信頼度: {String(selected.trustLevel ?? "未確認")}</p><p>状態: {String((selected as Record<string, unknown>).status ?? (selected as Record<string, unknown>).governanceStatus ?? "unknown")}</p></> : <p>一覧から項目を選んでください。</p>}</Card></div></Stack><Dialog isOpen={creating} onOpenChange={setCreating} title="新しい連絡先" footer={<Button onClick={() => setCreating(false)}>閉じる</Button>}><Stack><Field id="item-title" label="連絡先の名前"><input id="item-title" value={name} onChange={(event) => setName(event.target.value)} /></Field>{failed ? <p role="alert">{engine.journalUnreadable ? STORED_DATA_UNREADABLE : "保存できませんでした。もう一度お試しください。"}</p> : null}<ActionButton variant="primary" onClick={() => void createItem()} disabled={create.isPending || !name.trim()}>連絡先を保存する</ActionButton></Stack></Dialog><Navigation label="連絡先の画面" current="home" items={[{ id: "home", label: "連絡先", href: "#home" }]} /></Container>;
}

