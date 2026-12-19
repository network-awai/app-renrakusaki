import { useState } from "react";
import { useOsdkAction, useOsdkObject, useOsdkObjects } from "@osdk/react";
import {
  EmailAddress,
  Organization,
  Person,
  PhoneNumber,
  PostalAddress,
  createEmailAddress,
  createOrganization,
  createPerson,
  createPhoneNumber,
  createPostalAddress,
  deleteEmailAddress,
  deletePhoneNumber,
  deletePostalAddress,
  updateEmailAddress,
  updatePerson,
  updatePhoneNumber,
  updatePostalAddress,
} from "@renrakusaki/osdk";
import { EMAIL_RE, back, go, href, phoneText, toE164, useNotify, useServices } from "../app/services.tsx";
import { useValidatedAction } from "../app/useValidatedAction.ts";

type Row<T> = T & { key: string; id?: string; removed?: boolean };
type EmailRow = Row<{ address: string; label: string; isPrimary: boolean }>;
type PhoneRow = Row<{ phone: string; label: string; isPrimary: boolean }>;
type PostalRow = Row<{ postalCode: string; region: string; locality: string; streetAddress: string; countryCode: string; label: string }>;

const ADDRESS_LABELS = [["home", "自宅"], ["work", "仕事"], ["other", "その他"]] as const;
const PHONE_LABELS = [["mobile", "携帯"], ["home", "自宅"], ["work", "仕事"], ["other", "その他"]] as const;

export function PersonEdit({ personId, initialEmail }: { personId?: string; initialEmail?: string }) {
  const { object: person, isLoading } = useOsdkObject(Person, personId ?? "-", { enabled: Boolean(personId) });
  const { data: emails } = useOsdkObjects(EmailAddress, { where: { personId: personId ?? "-" } });
  const { data: phones } = useOsdkObjects(PhoneNumber, { where: { personId: personId ?? "-" } });
  const { data: postals } = useOsdkObjects(PostalAddress, { where: { personId: personId ?? "-" } });
  if (personId && (isLoading || !person || !emails || !phones || !postals)) {
    return isLoading || !emails ? <p className="o-center awai-muted">読み込み中…</p> : <main className="awai-container"><p>この連絡先は見つかりません。</p></main>;
  }
  return (
    <EditForm
      key={personId ?? "new"}
      personId={personId}
      person={person ?? undefined}
      emails={(emails ?? []).map((e) => ({ key: e.emailAddressId, id: e.emailAddressId, address: String(e.address), label: String(e.label), isPrimary: e.isPrimary === true }))}
      phones={(phones ?? []).map((p) => ({ key: p.phoneNumberId, id: p.phoneNumberId, phone: phoneText(p.e164), label: String(p.label), isPrimary: p.isPrimary === true }))}
      postals={(postals ?? []).map((a) => ({ key: a.postalAddressId, id: a.postalAddressId, postalCode: a.postalCode ?? "", region: a.region ?? "", locality: String(a.locality), streetAddress: a.streetAddress ?? "", countryCode: String(a.countryCode), label: String(a.label) }))}
      initialEmail={initialEmail}
    />
  );
}

function EditForm(props: {
  personId?: string;
  person?: { displayName?: string; givenName?: string; familyName?: string; nickname?: string; organizationId?: string; jobTitle?: string; notesCid?: string };
  emails: EmailRow[];
  phones: PhoneRow[];
  postals: PostalRow[];
  initialEmail?: string;
}) {
  const { newId, content } = useServices();
  const notify = useNotify();
  const { data: orgs } = useOsdkObjects(Organization, { orderBy: { name: "asc" } });
  const a = {
    createPerson: useValidatedAction(useOsdkAction(createPerson)),
    updatePerson: useValidatedAction(useOsdkAction(updatePerson)),
    createEmail: useValidatedAction(useOsdkAction(createEmailAddress)),
    updateEmail: useValidatedAction(useOsdkAction(updateEmailAddress)),
    deleteEmail: useValidatedAction(useOsdkAction(deleteEmailAddress)),
    createPhone: useValidatedAction(useOsdkAction(createPhoneNumber)),
    updatePhone: useValidatedAction(useOsdkAction(updatePhoneNumber)),
    deletePhone: useValidatedAction(useOsdkAction(deletePhoneNumber)),
    createPostal: useValidatedAction(useOsdkAction(createPostalAddress)),
    updatePostal: useValidatedAction(useOsdkAction(updatePostalAddress)),
    deletePostal: useValidatedAction(useOsdkAction(deletePostalAddress)),
    createOrg: useValidatedAction(useOsdkAction(createOrganization)),
  };
  const p = props.person;
  const [familyName, setFamily] = useState(p?.familyName ?? "");
  const [givenName, setGiven] = useState(p?.givenName ?? "");
  const [displayName, setDisplay] = useState(p?.displayName ?? "");
  const [nickname, setNickname] = useState(p?.nickname ?? "");
  const [organizationId, setOrg] = useState(p?.organizationId ?? "");
  const [newOrg, setNewOrg] = useState("");
  const [jobTitle, setJob] = useState(p?.jobTitle ?? "");
  const [notes, setNotes] = useState(content.getText(p?.notesCid) ?? "");
  const [emails, setEmails] = useState<EmailRow[]>(props.emails.length ? props.emails : props.initialEmail !== undefined || !props.personId ? [{ key: "e0", address: props.initialEmail ?? "", label: "home", isPrimary: true }] : []);
  const [phones, setPhones] = useState<PhoneRow[]>(props.phones);
  const [postals, setPostals] = useState<PostalRow[]>(props.postals);
  const [saving, setSaving] = useState(false);
  const autoName = [familyName, givenName].filter(Boolean).join(" ");
  const name = displayName.trim() || autoName.trim();
  const live = <T extends { removed?: boolean }>(rows: T[]) => rows.filter((r) => !r.removed);
  const badEmail = live(emails).some((e) => e.address.trim() && !EMAIL_RE.test(e.address.trim()));

  const saveAction = async (action: { run: (params: Record<string, unknown>) => Promise<boolean> }, params: Record<string, unknown>) => {
    if (!(await action.run(params))) throw new Error("SAVE_ACTION_FAILED");
  };

  const save = async () => {
    if (!name) return notify("名前を入れてください。", "error");
    if (badEmail) return notify("メールアドレスの形が正しくありません。", "error");
    setSaving(true);
    const pid = props.personId ?? newId("person");
    try {
      let orgId = organizationId;
      if (orgId === "__new") {
        orgId = newId("org");
        await saveAction(a.createOrg, { organizationId: orgId, name: newOrg.trim() });
      }
      const notesCid = notes.trim() ? content.putText(notes.trim()) : undefined;
      const fields = {
        displayName: name,
        ...(givenName.trim() ? { givenName: givenName.trim() } : {}),
        ...(familyName.trim() ? { familyName: familyName.trim() } : {}),
        ...(nickname.trim() ? { nickname: nickname.trim() } : {}),
        ...(orgId ? { organizationId: orgId } : {}),
        ...(jobTitle.trim() ? { jobTitle: jobTitle.trim() } : {}),
        ...(notesCid ? { notesCid } : {}),
      };
      if (props.personId) await saveAction(a.updatePerson, { objectToModifyParameter: pid, ...fields });
      else await saveAction(a.createPerson, { personId: pid, ...fields });

      for (const e of emails) {
        const address = e.address.trim();
        if (e.id && (e.removed || !address)) await saveAction(a.deleteEmail, { objectToDeleteParameter: e.id });
        else if (e.removed || !address) continue;
        else if (e.id) await saveAction(a.updateEmail, { objectToModifyParameter: e.id, address, label: e.label, isPrimary: e.isPrimary });
        else await saveAction(a.createEmail, { emailAddressId: newId("email"), personId: pid, address, label: e.label, isPrimary: e.isPrimary });
      }
      for (const ph of phones) {
        const raw = ph.phone.trim();
        if (ph.id && (ph.removed || !raw)) await saveAction(a.deletePhone, { objectToDeleteParameter: ph.id });
        else if (ph.removed || !raw) continue;
        else if (ph.id) await saveAction(a.updatePhone, { objectToModifyParameter: ph.id, e164: toE164(raw), label: ph.label, isPrimary: ph.isPrimary });
        else await saveAction(a.createPhone, { phoneNumberId: newId("phone"), personId: pid, e164: toE164(raw), label: ph.label, isPrimary: ph.isPrimary });
      }
      for (const ad of postals) {
        const filled = ad.locality.trim();
        if (ad.id && (ad.removed || !filled)) await saveAction(a.deletePostal, { objectToDeleteParameter: ad.id });
        else if (ad.removed || !filled) continue;
        else {
          const body = {
            locality: ad.locality.trim(),
            countryCode: ad.countryCode.trim().toUpperCase() || "JP",
            label: ad.label,
            ...(ad.postalCode.trim() ? { postalCode: ad.postalCode.trim() } : {}),
            ...(ad.region.trim() ? { region: ad.region.trim() } : {}),
            ...(ad.streetAddress.trim() ? { streetAddress: ad.streetAddress.trim() } : {}),
          };
          if (ad.id) await saveAction(a.updatePostal, { objectToModifyParameter: ad.id, ...body });
          else await saveAction(a.createPostal, { postalAddressId: newId("postal"), personId: pid, ...body });
        }
      }
      notify("保存しました。");
      go(href("person", pid), true);
    } catch (err) {
      if (String((err as Error).message) !== "SAVE_ACTION_FAILED") notify("保存できませんでした。もう一度お試しください。", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="o-shell">
      <header className="o-appbar">
        <button type="button" className="o-icon-button" aria-label="やめる" onClick={() => back(props.personId ? href("person", props.personId) : href())}>
          <span aria-hidden="true">✕</span>
        </button>
        <h1 className="o-appbar-title">{props.personId ? "連絡先を編集" : "連絡先を作る"}</h1>
        <button type="button" className="awai-button awai-button--primary" disabled={saving || !name} aria-busy={saving || undefined} onClick={() => void save()}>
          保存
        </button>
      </header>
      <main className="o-main awai-stack">
        <form className="awai-stack" onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <fieldset className="awai-card awai-stack">
            <legend className="awai-heading">名前</legend>
            <Field id="f-family" label="姓" value={familyName} onChange={setFamily} />
            <Field id="f-given" label="名" value={givenName} onChange={setGiven} />
            <Field id="f-display" label="表示名" value={displayName} onChange={setDisplay} placeholder={autoName || "例: 佐藤 花子"} />
            <Field id="f-nick" label="ニックネーム" value={nickname} onChange={setNickname} />
          </fieldset>

          <fieldset className="awai-card awai-stack">
            <legend className="awai-heading">会社・組織</legend>
            <div className="awai-field">
              <label htmlFor="f-org">会社</label>
              <select id="f-org" className="o-input" value={organizationId} onChange={(e) => setOrg(e.target.value)}>
                <option value="">なし</option>
                {(orgs ?? []).map((o) => <option key={o.organizationId} value={o.organizationId}>{o.name}</option>)}
                <option value="__new">新しい会社を作る…</option>
              </select>
            </div>
            {organizationId === "__new" && <Field id="f-neworg" label="新しい会社の名前" value={newOrg} onChange={setNewOrg} />}
            <Field id="f-job" label="役職" value={jobTitle} onChange={setJob} />
          </fieldset>

          <fieldset className="awai-card awai-stack">
            <legend className="awai-heading">メールアドレス</legend>
            {emails.map((e, i) => !e.removed && (
              <div key={e.key} className="o-detail-row">
                <Field id={`f-email-${i}`} label={`メールアドレス ${i + 1}`} type="email" value={e.address} onChange={(v) => setEmails(emails.map((x) => (x.key === e.key ? { ...x, address: v } : x)))} />
                <LabelSelect id={`f-email-l-${i}`} options={ADDRESS_LABELS} value={e.label} onChange={(v) => setEmails(emails.map((x) => (x.key === e.key ? { ...x, label: v } : x)))} />
                <button type="button" className="awai-button awai-button--text" aria-label={`メールアドレス ${i + 1} を消す`} onClick={() => setEmails(emails.map((x) => (x.key === e.key ? { ...x, removed: true } : x)))}>消す</button>
              </div>
            ))}
            <button type="button" className="awai-button awai-button--text" onClick={() => setEmails([...emails, { key: `e${Date.now()}`, address: "", label: "home", isPrimary: live(emails).length === 0 }])}>＋ メールアドレスを足す</button>
          </fieldset>

          <fieldset className="awai-card awai-stack">
            <legend className="awai-heading">電話番号</legend>
            {phones.map((ph, i) => !ph.removed && (
              <div key={ph.key} className="o-detail-row">
                <Field id={`f-phone-${i}`} label={`電話番号 ${i + 1}`} type="tel" value={ph.phone} onChange={(v) => setPhones(phones.map((x) => (x.key === ph.key ? { ...x, phone: v } : x)))} />
                <LabelSelect id={`f-phone-l-${i}`} options={PHONE_LABELS} value={ph.label} onChange={(v) => setPhones(phones.map((x) => (x.key === ph.key ? { ...x, label: v } : x)))} />
                <button type="button" className="awai-button awai-button--text" aria-label={`電話番号 ${i + 1} を消す`} onClick={() => setPhones(phones.map((x) => (x.key === ph.key ? { ...x, removed: true } : x)))}>消す</button>
              </div>
            ))}
            <button type="button" className="awai-button awai-button--text" onClick={() => setPhones([...phones, { key: `p${Date.now()}`, phone: "", label: "mobile", isPrimary: live(phones).length === 0 }])}>＋ 電話番号を足す</button>
          </fieldset>

          <fieldset className="awai-card awai-stack">
            <legend className="awai-heading">住所</legend>
            {postals.map((ad, i) => {
              if (ad.removed) return null;
              const set = (k: keyof PostalRow) => (v: string) => setPostals(postals.map((x) => (x.key === ad.key ? { ...x, [k]: v } : x)));
              return (
                <div key={ad.key} className="awai-stack o-detail-block">
                  <Field id={`f-zip-${i}`} label="郵便番号" value={ad.postalCode} onChange={set("postalCode")} />
                  <Field id={`f-region-${i}`} label="都道府県" value={ad.region} onChange={set("region")} />
                  <Field id={`f-locality-${i}`} label="市区町村" value={ad.locality} onChange={set("locality")} />
                  <Field id={`f-street-${i}`} label="番地・建物" value={ad.streetAddress} onChange={set("streetAddress")} />
                  <Field id={`f-country-${i}`} label="国（JP など 2 文字）" value={ad.countryCode} onChange={set("countryCode")} />
                  <div className="o-row">
                    <LabelSelect id={`f-postal-l-${i}`} options={ADDRESS_LABELS} value={ad.label} onChange={set("label")} />
                    <button type="button" className="awai-button awai-button--text" aria-label={`住所 ${i + 1} を消す`} onClick={() => setPostals(postals.map((x) => (x.key === ad.key ? { ...x, removed: true } : x)))}>消す</button>
                  </div>
                </div>
              );
            })}
            <button type="button" className="awai-button awai-button--text" onClick={() => setPostals([...postals, { key: `a${Date.now()}`, postalCode: "", region: "", locality: "", streetAddress: "", countryCode: "JP", label: "home" }])}>＋ 住所を足す</button>
          </fieldset>

          <fieldset className="awai-card awai-stack">
            <legend className="awai-heading">メモ</legend>
            <div className="awai-field">
              <label htmlFor="f-notes" className="awai-sr-only">メモ</label>
              <textarea id="f-notes" className="o-input o-textarea" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="この端末の中だけに保存されます" />
            </div>
          </fieldset>
          <button type="submit" className="awai-sr-only">保存</button>
        </form>
      </main>
    </div>
  );
}

function Field(props: { id: string; label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div className="awai-field">
      <label htmlFor={props.id}>{props.label}</label>
      <input id={props.id} className="o-input" type={props.type ?? "text"} value={props.value} placeholder={props.placeholder} onChange={(e) => props.onChange(e.target.value)} />
    </div>
  );
}

function LabelSelect(props: { id: string; options: ReadonlyArray<readonly [string, string]>; value: string; onChange: (v: string) => void }) {
  return (
    <div className="awai-field">
      <label htmlFor={props.id} className="awai-sr-only">種類</label>
      <select id={props.id} className="o-input" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
