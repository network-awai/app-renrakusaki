import { useMemo, useState } from "react";
import type { ObjectSet, Osdk } from "@osdk/client";
import { useObjectSet, useOsdkFunction, useOsdkObjects } from "@osdk/react";
import { ContactGroup, EmailAddress, Organization, Person, PhoneNumber, findPersonByEmail, findPersonByPhone, membersOfGroup } from "@renrakusaki/osdk";
import { EMAIL_RE, href, phoneText, toE164 } from "../app/services.tsx";
import { SearchField } from "@awai/ui/react";

export type PeopleKind = { type: "all" } | { type: "trash" } | { type: "group"; groupId: string };
type PersonObj = Osdk.Instance<Person>;

export function PeopleList({ kind }: { kind: PeopleKind }) {
  if (kind.type === "group") return <GroupPeople groupId={kind.groupId} />;
  return <AllPeople trash={kind.type === "trash"} />;
}

function AllPeople({ trash }: { trash: boolean }) {
  const [q, setQ] = useState("");
  const { data: people, isLoading } = useOsdkObjects(Person, { where: { state: trash ? "trashed" : "active" }, orderBy: { displayName: "asc" } });
  const { data: emails } = useOsdkObjects(EmailAddress, {});
  const { data: phones } = useOsdkObjects(PhoneNumber, {});
  const { data: orgs } = useOsdkObjects(Organization, {});
  const query = q.trim();
  const isEmail = EMAIL_RE.test(query);
  const isPhone = /^[+0-9][0-9\s()-]{6,}$/.test(query);
  // Exact lookups go through the ontology Functions (findPersonByEmail / findPersonByPhone).
  const byEmail = useOsdkFunction(findPersonByEmail, { params: { address: query }, dependsOn: ["Person", "EmailAddress"], enabled: !trash && isEmail });
  const byPhone = useOsdkFunction(findPersonByPhone, { params: { phone: isPhone ? toE164(query) : query }, dependsOn: ["Person", "PhoneNumber"], enabled: !trash && isPhone });
  const exact = useObjectSet((isEmail ? byEmail.data : isPhone ? byPhone.data : undefined) as ObjectSet<Person> | undefined, {});

  const detailsOf = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const e of emails ?? []) m.set(e.personId as string, [...(m.get(e.personId as string) ?? []), String(e.address)]);
    for (const p of phones ?? []) m.set(p.personId as string, [...(m.get(p.personId as string) ?? []), String(p.e164), phoneText(p.e164)]);
    return m;
  }, [emails, phones]);
  const orgName = new Map((orgs ?? []).map((o) => [o.organizationId, o.name ?? ""]));
  const needle = query.toLowerCase();
  const filtered = (people ?? []).filter((p) => {
    if (!needle) return true;
    const hay = [p.displayName, p.nickname, p.givenName, p.familyName, orgName.get(p.organizationId ?? ""), ...(detailsOf.get(p.personId) ?? [])].join(" ").toLowerCase();
    return hay.includes(needle);
  });
  const starred = !trash && !needle ? filtered.filter((p) => p.isStarred) : [];

  return (
    <div className="awai-stack">
      {!trash && (
        <SearchField id="p-search" label="連絡先を検索" placeholder="名前・メール・電話番号で探す" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      )}
      {(isEmail || isPhone) && exact.data && (
        <section aria-labelledby="p-exact">
          <h2 id="p-exact" className="o-section-title">{isEmail ? "このメールアドレスの人" : "この電話番号の人"}</h2>
          {exact.data.length ? <Rows people={exact.data as PersonObj[]} detailsOf={detailsOf} orgName={orgName} label="ぴったり合う人" /> : <p className="awai-muted">見つかりませんでした。</p>}
        </section>
      )}
      {starred.length > 0 && (
        <section aria-labelledby="p-star">
          <h2 id="p-star" className="o-section-title">スター付き</h2>
          <Rows people={starred} detailsOf={detailsOf} orgName={orgName} label="スター付きの連絡先" />
        </section>
      )}
      <section aria-labelledby="p-all">
        <h2 id="p-all" className="o-section-title">{trash ? "ゴミ箱の連絡先" : `連絡先（${filtered.length}）`}</h2>
        {!people && isLoading ? <p className="awai-muted">読み込み中…</p> : filtered.length === 0 ? <p className="o-empty awai-muted">{trash ? "ゴミ箱は空です。" : "見つかりませんでした。"}</p> : <Rows people={filtered} detailsOf={detailsOf} orgName={orgName} label="連絡先の一覧" />}
      </section>
    </div>
  );
}

function GroupPeople({ groupId }: { groupId: string }) {
  const fn = useOsdkFunction(membersOfGroup, { params: { groupId }, dependsOn: ["Person", "GroupMembership"] });
  const { data } = useObjectSet(fn.data as ObjectSet<Person> | undefined, {});
  const { data: groups } = useOsdkObjects(ContactGroup, {});
  const group = groups?.find((g) => g.groupId === groupId);
  return (
    <div className="awai-stack">
      <h2 className="o-section-title">{group?.name ?? "グループ"}</h2>
      {group?.description && <p className="awai-muted awai-caption">{group.description}</p>}
      {!data ? <p className="awai-muted">読み込み中…</p> : data.length === 0 ? <p className="o-empty awai-muted">このグループには誰もいません。</p> : <Rows people={data as PersonObj[]} detailsOf={new Map()} orgName={new Map()} label="グループの連絡先" />}
    </div>
  );
}

function Rows({ people, detailsOf, orgName, label }: { people: PersonObj[]; detailsOf: Map<string, string[]>; orgName: Map<string, string>; label: string }) {
  return (
    <ul className="o-list" aria-label={label}>
      {people.map((p) => {
        const sub = [orgName.get(p.organizationId ?? ""), detailsOf.get(p.personId)?.[0]].filter(Boolean).join("・");
        return (
          <li key={p.personId}>
            <a className="o-thread-row" href={href("person", p.personId)}>
              <span className="o-avatar" aria-hidden="true">{String(p.displayName).slice(0, 1)}</span>
              <span className="o-thread-main">
                <span className="o-thread-from">{p.displayName}{p.isStarred ? <span aria-label="スター付き"> ★</span> : null}</span>
                {sub && <span className="o-thread-snippet awai-muted awai-caption">{sub}</span>}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
