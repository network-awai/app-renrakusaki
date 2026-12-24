import { useState } from "react";
import { useOsdkAction, useOsdkObjects } from "@osdk/react";
import {
  ContactIdentity,
  ContactShare,
  FollowRelationship,
  TransmissionConsent,
  createContactIdentity,
  deleteContactIdentity,
  deleteFollowRelationship,
  revokeContactShare,
  revokeFollowRelationship,
  revokeTransmissionConsent,
} from "@renrakusaki/osdk";
import { fullDate, href, useRun, useServices } from "../app/services.tsx";
import { SELF_IDENTITY_PREF, SHARE_STATE } from "./PersonDetail.tsx";
import { ConfirmDialog } from "./Dialog.tsx";

const CONSENT_STATE: Record<string, string> = { granted: "使えます", used: "使いました", revoked: "取り消しました" };

export function SettingsView() {
  return (
    <div className="awai-stack">
      <SelfIdentity />
      <Follows />
      <Shares />
      <Consents />
      <section className="awai-card" aria-labelledby="s-about">
        <h2 id="s-about" className="awai-heading">この端末の連絡先</h2>
        <p className="awai-muted">連絡先はこの端末の中だけに保存されます。外部への送信はオフです。共有するときは、そのたびに相手を確かめて同意してもらいます。</p>
      </section>
    </div>
  );
}

function SelfIdentity() {
  const { prefs, newId, now } = useServices();
  const run = useRun();
  const { data: identities } = useOsdkObjects(ContactIdentity, { orderBy: { handle: "asc" } });
  const { data: follows } = useOsdkObjects(FollowRelationship, {});
  const create = useOsdkAction(createContactIdentity);
  const remove = useOsdkAction(deleteContactIdentity);
  const [self, setSelf] = useState(prefs.get(SELF_IDENTITY_PREF) ?? "");
  const [handle, setHandle] = useState("");
  const [deleting, setDeleting] = useState<{ entityId: string; handle: string } | null>(null);
  const choose = (v: string) => {
    prefs.set(SELF_IDENTITY_PREF, v);
    setSelf(v);
  };
  const add = () =>
    void run(async () => {
      const entityId = newId("identity");
      await create.applyAction({ entityId, handle: handle.trim().replace(/^@/, ""), registrationTimestamp: now().toISOString(), isActive: true } as never);
      choose(entityId);
      setHandle("");
    }, "自分の Awai ID を登録しました。");
  const inUse = (id: string) => (follows ?? []).some((f) => f.sourceIdentityId === id || f.targetIdentityId === id);
  return (
    <section className="awai-card awai-stack" aria-labelledby="s-self">
      <h2 id="s-self" className="awai-heading">自分の Awai ID</h2>
      <div className="awai-field">
        <label htmlFor="s-self-id">フォローに使う自分の ID</label>
        <select id="s-self-id" className="o-input" value={self} onChange={(e) => choose(e.target.value)}>
          <option value="">選んでいません</option>
          {(identities ?? []).map((i) => <option key={i.entityId} value={i.entityId}>@{i.handle}</option>)}
        </select>
      </div>
      <div className="o-row">
        <div className="awai-field">
          <label htmlFor="s-handle">新しく登録するハンドル</label>
          <input id="s-handle" className="o-input" value={handle} onChange={(e) => setHandle(e.target.value)} />
        </div>
        <button type="button" className="awai-button awai-button--tonal" disabled={!handle.trim()} onClick={add}>登録</button>
      </div>
      {(identities ?? []).length > 0 && (
        <ul className="o-plain" aria-label="登録されている Awai ID">
          {(identities ?? []).map((i) => (
            <li key={i.entityId} className="o-row-item">
              <span>@{i.handle}{i.entityId === self ? "（自分）" : ""}</span>
              <button type="button" className="awai-button awai-button--text" aria-label={`@${i.handle} を削除`} onClick={() => setDeleting({ entityId: i.entityId, handle: i.handle ?? "" })}>削除</button>
            </li>
          ))}
        </ul>
      )}
      {deleting && (
        <ConfirmDialog
          title={`@${deleting.handle} を削除しますか？`}
          message={inUse(deleting.entityId) ? "フォローの記録が残っています。先にフォローの記録を消してください。" : "この Awai ID の記録を消します。"}
          confirmLabel="削除"
          destructive
          onCancel={() => setDeleting(null)}
          onConfirm={() =>
            void run(() => remove.applyAction({ objectToDeleteParameter: deleting.entityId } as never), "削除しました。").then((ok) => {
              if (ok && deleting.entityId === self) choose("");
              setDeleting(null);
            })
          }
        />
      )}
    </section>
  );
}

function Follows() {
  const { now } = useServices();
  const run = useRun();
  const { data: follows } = useOsdkObjects(FollowRelationship, { orderBy: { establishedAt: "desc" } });
  const { data: identities } = useOsdkObjects(ContactIdentity, {});
  const revoke = useOsdkAction(revokeFollowRelationship);
  const remove = useOsdkAction(deleteFollowRelationship);
  const handle = new Map((identities ?? []).map((i) => [i.entityId, `@${i.handle}`]));
  if (!follows?.length) return null;
  return (
    <section className="awai-card" aria-labelledby="s-follow">
      <h2 id="s-follow" className="awai-heading">フォロー</h2>
      <ul className="o-plain">
        {follows.map((f) => {
          const label = `${handle.get(String(f.sourceIdentityId)) ?? "?"} → ${handle.get(String(f.targetIdentityId)) ?? "?"}`;
          return (
            <li key={f.relationshipId} className="o-row-item">
              <span>
                <span className="o-block">{label}</span>
                <span className="awai-caption awai-muted">{f.isRevoked ? `やめました（${fullDate(f.revokedAt)}）` : `${fullDate(f.establishedAt)} から`}</span>
              </span>
              <span className="o-row">
                {!f.isRevoked && <button type="button" className="awai-button awai-button--text" aria-label={`${label} のフォローをやめる`} onClick={() => void run(() => revoke.applyAction({ objectToModifyParameter: f.relationshipId, revokedAt: now().toISOString() } as never), "フォローをやめました。")}>やめる</button>}
                <button type="button" className="awai-button awai-button--text" aria-label={`${label} の記録を消す`} onClick={() => void run(() => remove.applyAction({ objectToDeleteParameter: f.relationshipId } as never), "記録を消しました。")}>記録を消す</button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Shares() {
  const run = useRun();
  const { data: shares } = useOsdkObjects(ContactShare, { orderBy: { createdAt: "desc" } });
  const revoke = useOsdkAction(revokeContactShare);
  if (!shares?.length) return null;
  return (
    <section className="awai-card" aria-labelledby="s-share">
      <h2 id="s-share" className="awai-heading">共有した連絡先</h2>
      <ul className="o-plain">
        {shares.map((s) => (
          <li key={s.shareId} className="o-row-item">
            <span>
              <a className="o-block" href={href("person", String(s.personId))}>{s.recipientAddress}</a>
              <span className="awai-caption awai-muted">{SHARE_STATE[s.state ?? ""] ?? "状態不明"}・{fullDate(s.createdAt)}</span>
            </span>
            {s.state === "queued" && <button type="button" className="awai-button awai-button--text" aria-label={`${s.recipientAddress} への共有を取り消す`} onClick={() => void run(() => revoke.applyAction({ objectToModifyParameter: s.shareId } as never), "共有を取り消しました。")}>取り消す</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Consents() {
  const run = useRun();
  const { data: consents } = useOsdkObjects(TransmissionConsent, { orderBy: { createdAt: "desc" } });
  const revoke = useOsdkAction(revokeTransmissionConsent);
  return (
    <section className="awai-card" aria-labelledby="s-consent">
      <h2 id="s-consent" className="awai-heading">送信の同意</h2>
      {!consents?.length ? (
        <p className="awai-muted">まだ同意はありません。</p>
      ) : (
        <ul className="o-plain">
          {consents.map((c) => (
            <li key={c.consentId} className="o-row-item">
              <span>
                <span className="o-block">連絡先の共有・{CONSENT_STATE[String(c.state)] ?? c.state}</span>
                <span className="awai-caption awai-muted">期限 {fullDate(c.expiresAt)}</span>
              </span>
              {c.state === "granted" && <button type="button" className="awai-button awai-button--text" aria-label="この同意を取り消す" onClick={() => void run(() => revoke.applyAction({ objectToModifyParameter: c.consentId } as never), "同意を取り消しました。")}>取り消す</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
