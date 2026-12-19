import { useEffect, useState } from "react";
import { Container, Heading, Navigation, Stack } from "@awai/ui/react";
import { ScreenStateView, stateFromError } from "./ScreenState.tsx";
import type { ObjectSet } from "@osdk/client";
import { useOsdkClient, useOsdkObjects } from "@osdk/react";
import { ContactGroup, Person, findPersonByEmail } from "@renrakusaki/osdk";
import { go, href, useRoute, useServices } from "../app/services.tsx";
import { PeopleList } from "./PeopleList.tsx";
import { PersonDetail } from "./PersonDetail.tsx";
import { PersonEdit } from "./PersonEdit.tsx";
import { GroupsView } from "./GroupsView.tsx";
import { OrgsView } from "./OrgsView.tsx";
import { DuplicatesView } from "./DuplicatesView.tsx";
import { SettingsView } from "./SettingsView.tsx";

export function ContactsApp() {
  const route = useRoute();
  const client = useOsdkClient();
  const { shell, seedSample } = useServices();
  const [drawer, setDrawer] = useState(false);
  const { data: people, isLoading, error, refetch } = useOsdkObjects(Person, {});
  const [section, id] = route.path;

  // Sibling apps (otegami, yotei) open Renrakusaki on a person or on an email address (Awai Shell host v1).
  useEffect(() => {
    const take = async () => {
      const t = await shell.launchTarget();
      if (!t) return;
      if (t.objectType === "Person" || t.objectType === "renrakusaki.Person") return go(href("person", t.primaryKey));
      if (t.objectType === "mailto") {
        const set = (await client(findPersonByEmail).executeFunction({ address: t.primaryKey })) as unknown as ObjectSet<Person>;
        const page = await set.fetchPage({ $pageSize: 1 });
        const found = page.data[0];
        go(found ? href("person", found.personId) : `${href("new")}?email=${encodeURIComponent(t.primaryKey)}`);
      }
    };
    void take();
    addEventListener("focus", take);
    return () => removeEventListener("focus", take);
  }, [shell, client]);
  useEffect(() => setDrawer(false), [route]);

  if (isLoading && !people) return <Container className="awai-shell" data-state="loading"><Stack><Heading level={1}>連絡先</Heading><ScreenStateView state="loading" /></Stack></Container>;
  if (error) return <Container className="awai-shell" data-state={stateFromError(error)}><Stack><Heading level={1}>連絡先</Heading><ScreenStateView state={stateFromError(error)} onRetry={() => void refetch()} /></Stack></Container>;
  if (section === "person") return <PersonDetail personId={id} />;
  if (section === "edit") return <PersonEdit personId={id} />;
  if (section === "new") return <PersonEdit initialEmail={route.query.get("email") ?? undefined} />;

  let title = "連絡先";
  let body;
  switch (section) {
    case "group":
      title = "グループ";
      body = <PeopleList kind={{ type: "group", groupId: id }} />;
      break;
    case "trash":
      title = "ゴミ箱";
      body = <PeopleList kind={{ type: "trash" }} />;
      break;
    case "groups":
      title = "グループの管理";
      body = <GroupsView />;
      break;
    case "orgs":
      title = "会社・組織";
      body = <OrgsView />;
      break;
    case "duplicates":
      title = "重複の統合";
      body = <DuplicatesView />;
      break;
    case "settings":
      title = "設定";
      body = <SettingsView />;
      break;
    default:
      body =
        (people ?? []).length === 0 ? (
          <div className="awai-stack o-onboarding">
            <p>連絡先はまだありません。</p>
            <p className="awai-muted awai-caption">連絡先はこの端末の中だけに保存されます。共有するときは、そのたびに確認します。</p>
            <button type="button" className="awai-button awai-button--tonal" onClick={seedSample}>
              サンプルの連絡先で試す
            </button>
          </div>
        ) : (
          <PeopleList kind={{ type: "all" }} />
        );
  }

  return (
    <div className="o-shell">
      <header className="o-appbar">
        <button type="button" className="o-icon-button" aria-label="メニューを開く" aria-expanded={drawer} aria-controls="o-drawer" onClick={() => setDrawer((d) => !d)}>
          <span aria-hidden="true">☰</span>
        </button>
        <h1 className="o-appbar-title">{title}</h1>
      </header>
      <Drawer open={drawer} section={section} id={id} onClose={() => setDrawer(false)} />
      <main className="o-main">{body}</main>
      <a className="o-fab awai-button awai-button--primary" href={href("new")}>＋ 連絡先を作る</a>
      <Navigation label="連絡先の画面" current={section === "groups" ? "groups" : "contacts"} items={[{ id: "contacts", label: "連絡先", href: "#contacts" }, { id: "groups", label: "グループ", href: "#groups" }]} />
    </div>
  );
}

function Drawer(props: { open: boolean; section?: string; id?: string; onClose: () => void }) {
  const { data: groups } = useOsdkObjects(ContactGroup, { orderBy: { name: "asc" } });
  const cur = (s: string | undefined, i?: string) => (props.section === s && (i === undefined || props.id === i) ? "page" : undefined);
  return (
    <>
      {props.open && <div className="o-drawer-scrim" onClick={props.onClose} />}
      <nav id="o-drawer" className="o-drawer" data-open={props.open} aria-label="連絡先の場所">
        <ul>
          <li><a href={href()} aria-current={cur(undefined)}><span>連絡先</span></a></li>
          <li><a href={href("duplicates")} aria-current={cur("duplicates")}><span>重複の統合</span></a></li>
          <li><a href={href("trash")} aria-current={cur("trash")}><span>ゴミ箱</span></a></li>
        </ul>
        <h2 className="o-drawer-heading awai-caption">グループ</h2>
        <ul>
          {(groups ?? []).map((g) => (
            <li key={g.groupId}>
              <a href={href("group", g.groupId)} aria-current={cur("group", g.groupId)}><span>{g.name}</span></a>
            </li>
          ))}
          <li><a href={href("groups")} aria-current={cur("groups")}><span>グループを管理</span></a></li>
        </ul>
        <ul>
          <li><a href={href("orgs")} aria-current={cur("orgs")}><span>会社・組織</span></a></li>
          <li><a href={href("settings")} aria-current={cur("settings")}><span>設定</span></a></li>
        </ul>
      </nav>
    </>
  );
}
