import { useState } from "react";
import type { ObjectSet, Osdk } from "@osdk/client";
import { useObjectSet, useOsdkAction, useOsdkFunction, useOsdkObject, useOsdkObjects } from "@osdk/react";
import {
  ContactGroup,
  ContactIdentity,
  ContactShare,
  EmailAddress,
  FollowRelationship,
  GroupMembership,
  Organization,
  Person,
  PhoneNumber,
  PostalAddress,
  addPersonToGroup,
  createContactIdentity,
  deleteEmailAddress,
  deletePerson,
  deletePhoneNumber,
  deletePostalAddress,
  followIdentity,
  grantTransmissionConsent,
  mergePersons,
  possibleDuplicates,
  removePersonFromGroup,
  restorePerson,
  revokeContactShare,
  revokeFollowRelationship,
  revokeTransmissionConsent,
  sharePerson,
  trashPerson,
  updateContactIdentity,
  updatePerson,
} from "@renrakusaki/osdk";
import { EMAIL_RE, back, errorText, fullDate, go, href, phoneText, useNotify, useOpenApp, useServices } from "../app/services.tsx";
import { useValidatedAction } from "../app/useValidatedAction.ts";
import { recipientSetDigest } from "../osdk/renrakusakiRuntime.ts";
import { shareThroughCanonicalConsent } from "../consent.ts";
import { ConfirmDialog, Dialog } from "./Dialog.tsx";

export const SELF_IDENTITY_PREF = "network.awai.renrakusaki.self-identity";
const LABELS: Record<string, string> = { home: "自宅", work: "仕事", other: "その他", mobile: "携帯" };
type PersonObj = Osdk.Instance<Person>;

export function PersonDetail({ personId }: { personId: string }) {
  const { object: person, isLoading } = useOsdkObject(Person, personId);
  const { content } = useServices();
  const openApp = useOpenApp();
  const { data: emails } = useOsdkObjects(EmailAddress, { where: { personId }, orderBy: { address: "asc" } });
  const { data: phones } = useOsdkObjects(PhoneNumber, { where: { personId }, orderBy: { e164: "asc" } });
  const { data: addresses } = useOsdkObjects(PostalAddress, { where: { personId } });
  const { data: memberships } = useOsdkObjects(GroupMembership, { where: { personId } });
  const { object: org } = useOsdkObject(Organization, person?.organizationId ?? "-", { enabled: Boolean(person?.organizationId) });
  const star = useValidatedAction(useOsdkAction(updatePerson));
  const trash = useValidatedAction(useOsdkAction(trashPerson));
  const restore = useValidatedAction(useOsdkAction(restorePerson));
  const delPerson = useValidatedAction(useOsdkAction(deletePerson));
  const delEmail = useValidatedAction(useOsdkAction(deleteEmailAddress));
  const delPhone = useValidatedAction(useOsdkAction(deletePhoneNumber));
  const delPostal = useValidatedAction(useOsdkAction(deletePostalAddress));
  const leave = useValidatedAction(useOsdkAction(removePersonFromGroup));
  const [sharing, setSharing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [menu, setMenu] = useState(false);

  if (!person) return isLoading ? <p className="o-center awai-muted">読み込み中…</p> : <main className="awai-container"><p>この連絡先は見つかりません。</p><a className="awai-button awai-button--text" href={href()}>連絡先へ</a></main>;
  if (person.state === "merged" && person.mergedIntoPersonId) {
    return (
      <main className="awai-container awai-stack">
        <p>この連絡先は統合されました。</p>
        <a className="awai-button awai-button--primary" href={href("person", person.mergedIntoPersonId)}>統合先を開く</a>
      </main>
    );
  }
  const active = person.state === "active";
  const notes = content.getText(person.notesCid);

  /** Delete forever: remove every detail through its own action, then the person (delete-person needs no details left). */
  const deleteForever = async () => {
    for (const e of emails ?? []) if (!(await delEmail.run({ objectToDeleteParameter: e.emailAddressId }))) return false;
    for (const p of phones ?? []) if (!(await delPhone.run({ objectToDeleteParameter: p.phoneNumberId }))) return false;
    for (const a of addresses ?? []) if (!(await delPostal.run({ objectToDeleteParameter: a.postalAddressId }))) return false;
    for (const m of memberships ?? []) if (!(await leave.run({ objectToDeleteParameter: m.membershipId }))) return false;
    if (!(await delPerson.run({ objectToDeleteParameter: personId }, "完全に削除しました。"))) return false;
    go(href("trash"));
    return true;
  };

  return (
    <div className="o-shell">
      <header className="o-appbar">
        <button type="button" className="o-icon-button" aria-label="戻る" onClick={() => back(href())}>
          <span aria-hidden="true">←</span>
        </button>
        <div className="o-appbar-actions" role="toolbar" aria-label="この連絡先の操作">
          {active && (
            <>
              <button type="button" className="o-icon-button" aria-pressed={person.isStarred === true} aria-label={person.isStarred ? "スターを外す" : "スターを付ける"} onClick={() => void star.run({ objectToModifyParameter: personId, isStarred: !person.isStarred })}>
                <span aria-hidden="true">{person.isStarred ? "★" : "☆"}</span>
              </button>
              <a className="o-icon-button" href={href("edit", personId)} aria-label="編集"><span aria-hidden="true">✎</span></a>
            </>
          )}
          <button type="button" className="o-icon-button" aria-label="その他の操作" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <span aria-hidden="true">⋮</span>
          </button>
        </div>
      </header>
      <main className="o-main awai-stack">
        {menu && (
          <div className="o-menu" role="group" aria-label="その他の操作" onClick={() => setMenu(false)}>
            {active ? (
              <>
                <button type="button" className="awai-button awai-button--text" onClick={() => setSharing(true)}>連絡先を共有</button>
                <button type="button" className="awai-button awai-button--text" onClick={() => void trash.run({ objectToModifyParameter: personId }, "ゴミ箱に移しました。").then((ok) => ok && back(href()))}>ゴミ箱に移す</button>
              </>
            ) : (
              <>
                <button type="button" className="awai-button awai-button--text" onClick={() => void restore.run({ objectToModifyParameter: personId }, "元に戻しました。")}>元に戻す</button>
                <button type="button" className="awai-button awai-button--text" onClick={() => setConfirmDelete(true)}>完全に削除</button>
              </>
            )}
          </div>
        )}
        <div className="o-person-head">
          <span className="o-avatar o-avatar--big" aria-hidden="true">{String(person.displayName).slice(0, 1)}</span>
          <h1 className="awai-heading">{person.displayName}</h1>
          {person.nickname && <p className="awai-muted">「{person.nickname}」</p>}
          {(org || person.jobTitle) && <p className="awai-muted">{[org?.name, org?.department, person.jobTitle].filter(Boolean).join("・")}</p>}
          {!active && <p className="awai-status">この連絡先はゴミ箱にあります。</p>}
        </div>

        <div className="o-row o-row--center" role="group" aria-label="ほかのアプリで">
          {emails?.[0] && (
            <button type="button" className="awai-button awai-button--tonal" onClick={() => void openApp({ app: "otegami", objectType: "mailto", primaryKey: String(emails[0].address), view: "compose" })}>
              ✉ メールを送る
            </button>
          )}
          <button type="button" className="awai-button awai-button--tonal" onClick={() => void openApp({ app: "otegami", objectType: "renrakusaki.Person", primaryKey: personId, view: "messages" })}>
            メールのやりとり
          </button>
          <button type="button" className="awai-button awai-button--tonal" onClick={() => void openApp({ app: "yotei", objectType: "renrakusaki.Person", primaryKey: personId, view: "invite" })}>
            予定に招待
          </button>
          {person.photoFileId && (
            <button type="button" className="awai-button awai-button--tonal" onClick={() => void openApp({ app: "hozon", objectType: "File", primaryKey: person.photoFileId! })}>写真を開く</button>
          )}
        </div>

        <section className="awai-card" aria-labelledby="d-contact">
          <h2 id="d-contact" className="awai-heading">連絡先の情報</h2>
          <ul className="o-plain">
            {(emails ?? []).map((e) => (
              <li key={e.emailAddressId} className="o-row-item">
                <span>
                  <span className="o-block">{e.address}</span>
                  <span className="awai-caption awai-muted">メール・{LABELS[e.label ?? "other"]}{e.isPrimary ? "・メイン" : ""}</span>
                </span>
                <button type="button" className="awai-button awai-button--text" aria-label={`${e.address} にメールを送る`} onClick={() => void openApp({ app: "otegami", objectType: "mailto", primaryKey: String(e.address), view: "compose" })}>送る</button>
              </li>
            ))}
            {(phones ?? []).map((p) => (
              <li key={p.phoneNumberId}>
                <span className="o-block">{phoneText(p.e164)}</span>
                <span className="awai-caption awai-muted">電話・{LABELS[p.label ?? "other"]}{p.isPrimary ? "・メイン" : ""}</span>
              </li>
            ))}
            {(addresses ?? []).map((a) => (
              <li key={a.postalAddressId}>
                <span className="o-block">{[a.postalCode && `〒${a.postalCode}`, a.region, a.locality, a.streetAddress].filter(Boolean).join(" ")}{a.countryCode && a.countryCode !== "JP" ? `（${a.countryCode}）` : ""}</span>
                <span className="awai-caption awai-muted">住所・{LABELS[a.label ?? "other"]}</span>
              </li>
            ))}
            {!emails?.length && !phones?.length && !addresses?.length && <li className="awai-muted">まだ情報がありません。</li>}
          </ul>
        </section>

        <GroupsSection personId={personId} memberships={(memberships ?? []).map((m) => ({ membershipId: m.membershipId, groupId: String(m.groupId) }))} editable={active} />
        {notes && (
          <section className="awai-card" aria-labelledby="d-notes">
            <h2 id="d-notes" className="awai-heading">メモ</h2>
            <p className="o-pre">{notes}</p>
          </section>
        )}
        <NetworkSection person={person} />
        {active && <DuplicatesSection person={person} />}
        <SharesSection personId={personId} />
        <p className="awai-caption awai-muted">更新: {fullDate(person.updatedAt)}</p>
      </main>
      {sharing && <ShareDialog person={person} onClose={() => setSharing(false)} />}
      {confirmDelete && (
        <ConfirmDialog
          title="完全に削除しますか？"
          message="メールアドレス・電話番号・住所・グループも一緒に消えます。元に戻せません。"
          confirmLabel="完全に削除"
          destructive
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void deleteForever().then(() => setConfirmDelete(false))}
        />
      )}
    </div>
  );
}

function GroupsSection({ personId, memberships, editable }: { personId: string; memberships: Array<{ membershipId: string; groupId: string }>; editable: boolean }) {
  const { newId } = useServices();
  const { data: groups } = useOsdkObjects(ContactGroup, { orderBy: { name: "asc" } });
  const join = useValidatedAction(useOsdkAction(addPersonToGroup));
  const leave = useValidatedAction(useOsdkAction(removePersonFromGroup));
  const [picking, setPicking] = useState(false);
  const name = new Map((groups ?? []).map((g) => [g.groupId, g.name ?? ""]));
  const inGroups = new Set(memberships.map((m) => m.groupId));
  return (
    <section className="awai-card" aria-labelledby="d-groups">
      <h2 id="d-groups" className="awai-heading">グループ</h2>
      <p className="o-chips">
        {memberships.map((m) => (
          <span key={m.membershipId} className="o-chip">
            {name.get(m.groupId) ?? m.groupId}
            {editable && (
              <button type="button" className="o-chip-x" aria-label={`${name.get(m.groupId)} から外す`} onClick={() => void leave.run({ objectToDeleteParameter: m.membershipId }, "グループから外しました。")}>×</button>
            )}
          </span>
        ))}
        {memberships.length === 0 && <span className="awai-muted">どのグループにも入っていません。</span>}
      </p>
      {editable && <button type="button" className="awai-button awai-button--text" onClick={() => setPicking(true)}>＋ グループに入れる</button>}
      {picking && (
        <Dialog title="グループに入れる" onClose={() => setPicking(false)} actions={<button type="button" className="awai-button awai-button--text" onClick={() => setPicking(false)}>閉じる</button>}>
          <ul className="o-plain">
            {(groups ?? []).filter((g) => !inGroups.has(g.groupId)).map((g) => (
              <li key={g.groupId}>
                <button type="button" className="awai-button awai-button--text" onClick={() => void join.run({ membershipId: newId("member"), groupId: g.groupId, personId }, `${g.name} に入れました。`).then((ok) => ok && setPicking(false))}>{g.name}</button>
              </li>
            ))}
          </ul>
        </Dialog>
      )}
    </section>
  );
}

/** possibleDuplicates Function + merge-persons action. */
function DuplicatesSection({ person }: { person: PersonObj }) {
  const fn = useOsdkFunction(possibleDuplicates, { params: { personId: person.personId }, dependsOn: ["Person", "EmailAddress", "PhoneNumber"] });
  const { data } = useObjectSet(fn.data as ObjectSet<Person> | undefined, {});
  const [merging, setMerging] = useState<PersonObj | null>(null);
  if (!data || data.length === 0) return null;
  return (
    <section className="awai-card" aria-labelledby="d-dup">
      <h2 id="d-dup" className="awai-heading">重複しているかもしれない連絡先</h2>
      <ul className="o-plain">
        {(data as PersonObj[]).map((d) => (
          <li key={d.personId} className="o-row-item">
            <a href={href("person", d.personId)}>{d.displayName}</a>
            <button type="button" className="awai-button awai-button--tonal" onClick={() => setMerging(d)}>統合する</button>
          </li>
        ))}
      </ul>
      {merging && <MergeDialog a={person} b={merging} onClose={() => setMerging(null)} />}
    </section>
  );
}

export function MergeDialog({ a, b, onClose }: { a: PersonObj; b: PersonObj; onClose: () => void }) {
  const merge = useValidatedAction(useOsdkAction(mergePersons));
  const [keep, setKeep] = useState(a.personId);
  const survivor = keep === a.personId ? a : b;
  const dup = keep === a.personId ? b : a;
  return (
    <Dialog
      title="連絡先を統合"
      onClose={onClose}
      actions={
        <>
          <button type="button" className="awai-button awai-button--text" onClick={onClose}>やめる</button>
          <button
            type="button"
            className="awai-button awai-button--primary"
            onClick={() =>
              void merge.run({ objectToModifyParameter: dup.personId, mergedIntoPersonId: survivor.personId }, "統合しました。").then((ok) => {
                if (ok) {
                  onClose();
                  go(href("person", survivor.personId));
                }
              })
            }
          >
            統合する
          </button>
        </>
      }
    >
      <p>残す方を選んでください。もう一方のメールアドレス・電話番号・住所・グループは、残す方に移ります。</p>
      <fieldset className="o-checks">
        <legend className="awai-sr-only">残す連絡先</legend>
        {[a, b].map((p) => (
          <label key={p.personId} className="o-check">
            <input type="radio" name="keep" checked={keep === p.personId} onChange={() => setKeep(p.personId)} />
            <span>{p.displayName}<span className="awai-caption awai-muted">（{p.personId === a.personId ? "この連絡先" : "候補"}）</span></span>
          </label>
        ))}
      </fieldset>
    </Dialog>
  );
}

/** Awai network identity of the person, and following it from my own identity. */
function NetworkSection({ person }: { person: PersonObj }) {
  const { newId, now, prefs } = useServices();
  const { object: identity } = useOsdkObject(ContactIdentity, person.identityId ?? "-", { enabled: Boolean(person.identityId) });
  const self = prefs.get(SELF_IDENTITY_PREF);
  const { data: edges } = useOsdkObjects(FollowRelationship, { where: { sourceIdentityId: self ?? "-", targetIdentityId: person.identityId ?? "-" } });
  const createIdentity = useValidatedAction(useOsdkAction(createContactIdentity));
  const updateIdentity = useValidatedAction(useOsdkAction(updateContactIdentity));
  const link = useValidatedAction(useOsdkAction(updatePerson));
  const follow = useValidatedAction(useOsdkAction(followIdentity));
  const unfollow = useValidatedAction(useOsdkAction(revokeFollowRelationship));
  const [edit, setEdit] = useState<{ handle: string; did: string } | null>(null);
  const activeEdge = (edges ?? []).find((e) => e.isRevoked !== true);
  const save = async () => {
    if (!edit) return;
    const ok = identity
      ? await updateIdentity.run({ objectToModifyParameter: identity.entityId, handle: edit.handle, ...(edit.did ? { did: edit.did } : {}) }, "Awai ID を保存しました。")
      : await (async () => {
          const entityId = newId("identity");
          if (!(await createIdentity.run({ entityId, handle: edit.handle, ...(edit.did ? { did: edit.did } : {}), registrationTimestamp: now().toISOString(), isActive: true }))) return false;
          return link.run({ objectToModifyParameter: person.personId, identityId: entityId }, "Awai ID を登録しました。");
        })();
    if (ok) setEdit(null);
  };
  if (person.state !== "active" && !identity) return null;
  return (
    <section className="awai-card" aria-labelledby="d-net">
      <h2 id="d-net" className="awai-heading">Awai のつながり</h2>
      {identity ? (
        <>
          <p>@{identity.handle}{identity.isActive ? "" : "（使われていません）"}</p>
          <div className="o-row">
            <button type="button" className="awai-button awai-button--text" onClick={() => setEdit({ handle: identity.handle ?? "", did: identity.did ?? "" })}>Awai ID を編集</button>
            {self && self !== identity.entityId && (activeEdge ? (
              <button type="button" className="awai-button awai-button--tonal" onClick={() => void unfollow.run({ objectToModifyParameter: activeEdge.relationshipId, revokedAt: now().toISOString() }, "フォローをやめました。")}>フォローをやめる</button>
            ) : (
              <button type="button" className="awai-button awai-button--tonal" onClick={() => void follow.run({ relationshipId: newId("follow"), sourceIdentityId: self, targetIdentityId: identity.entityId, establishedAt: now().toISOString() }, "フォローしました。")}>フォローする</button>
            ))}
          </div>
          {!self && <p className="awai-caption awai-muted">フォローするには、設定で自分の Awai ID を選んでください。</p>}
        </>
      ) : (
        <button type="button" className="awai-button awai-button--text" onClick={() => setEdit({ handle: "", did: "" })}>＋ Awai ID を登録</button>
      )}
      {edit && (
        <Dialog
          title="Awai ID"
          onClose={() => setEdit(null)}
          actions={
            <>
              <button type="button" className="awai-button awai-button--text" onClick={() => setEdit(null)}>やめる</button>
              <button type="button" className="awai-button awai-button--primary" disabled={!edit.handle.trim()} onClick={() => void save()}>保存</button>
            </>
          }
        >
          <div className="awai-field">
            <label htmlFor="n-handle">ハンドル</label>
            <input id="n-handle" className="o-input" value={edit.handle} onChange={(e) => setEdit({ ...edit, handle: e.target.value.replace(/^@/, "") })} />
          </div>
          <div className="awai-field">
            <label htmlFor="n-did">DID（わかれば）</label>
            <input id="n-did" className="o-input" value={edit.did} onChange={(e) => setEdit({ ...edit, did: e.target.value })} placeholder="did:..." />
          </div>
        </Dialog>
      )}
    </section>
  );
}

function SharesSection({ personId }: { personId: string }) {
  const { data: shares } = useOsdkObjects(ContactShare, { where: { personId }, orderBy: { createdAt: "desc" } });
  const revoke = useValidatedAction(useOsdkAction(revokeContactShare));
  if (!shares?.length) return null;
  return (
    <section className="awai-card" aria-labelledby="d-share">
      <h2 id="d-share" className="awai-heading">共有</h2>
      <ul className="o-plain">
        {shares.map((s) => (
          <li key={s.shareId} className="o-row-item">
            <span>{s.recipientAddress}<span className="awai-caption awai-muted o-block">{s.state === "queued" ? "共有待ち（外部への送信がオンになると送られます）" : "取り消し済み"}</span></span>
            {s.state === "queued" && <button type="button" className="awai-button awai-button--text" aria-label={`${s.recipientAddress} への共有を取り消す`} onClick={() => void revoke.run({ objectToModifyParameter: s.shareId }, "共有を取り消しました。")}>取り消す</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** KOTOBA-164: share-person is external transmission; the canonical client runtime owns consent. */
export function ShareDialog({ person, onClose }: { person: PersonObj; onClose: () => void }) {
  const { newId, now } = useServices();
  const notify = useNotify();
  const grant = useValidatedAction(useOsdkAction(grantTransmissionConsent));
  const revoke = useValidatedAction(useOsdkAction(revokeTransmissionConsent));
  const share = useValidatedAction(useOsdkAction(sharePerson));
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = EMAIL_RE.test(address.trim());
  const confirm = async () => {
    if (!valid) return;
    setBusy(true);
    const consentId = newId("consent");
    const recipient = address.trim();
    try {
      await shareThroughCanonicalConsent(person.personId, recipient, async ({ personId, recipientAddress }) => {
        const granted = await grant.run({ consentId, actionScope: "share-person", recipientSetSha256: recipientSetDigest([recipientAddress]), expiresAt: new Date(now().getTime() + 5 * 60_000).toISOString() });
        if (!granted) throw new Error("CONSENT_NOT_GRANTED");
        const shared = await share.run({ shareId: newId("share"), personId, recipientAddress, consentId });
        if (!shared) {
          await revoke.run({ objectToModifyParameter: consentId });
          throw new Error("SHARE_NOT_QUEUED");
        }
        return { ok: true };
      });
      notify("共有待ちにしました。外部への送信がオンになると送られます。");
      onClose();
    } catch (error) {
      if (String((error as Error)?.message ?? error) !== "CONSENT_NOT_GRANTED") notify(errorText(error), "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      title="連絡先を共有"
      onClose={onClose}
      actions={
        <>
          <button type="button" className="awai-button awai-button--text" onClick={onClose}>やめる</button>
          <button type="button" className="awai-button awai-button--primary" disabled={!valid || busy} aria-busy={busy || undefined} onClick={() => void confirm()}>共有を続ける</button>
        </>
      }
    >
      <div className="awai-field">
        <label htmlFor="sh-to">共有する相手のメールアドレス</label>
        <input id="sh-to" className="o-input" type="email" inputMode="email" value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <p className="awai-caption awai-muted">次の画面で、この端末の共有ランタイムが相手と内容を確認して同意を求めます。</p>
    </Dialog>
  );
}
