import { useState } from "react";
import { useOsdkAction, useOsdkObjects } from "@osdk/react";
import { Organization, Person, createOrganization, deleteOrganization, updateOrganization } from "@renrakusaki/osdk";
import { href, useServices } from "../app/services.tsx";
import { useValidatedAction } from "../app/useValidatedAction.ts";
import { ConfirmDialog, Dialog } from "./Dialog.tsx";

type Editing = { organizationId?: string; name: string; department: string; domain: string };

export function OrgsView() {
  const { newId } = useServices();
  const { data: orgs } = useOsdkObjects(Organization, { orderBy: { name: "asc" } });
  const { data: people } = useOsdkObjects(Person, { where: { state: "active" } });
  const create = useValidatedAction(useOsdkAction(createOrganization));
  const update = useValidatedAction(useOsdkAction(updateOrganization));
  const remove = useValidatedAction(useOsdkAction(deleteOrganization));
  const [editing, setEditing] = useState<Editing | null>(null);
  const [deleting, setDeleting] = useState<{ organizationId: string; name: string } | null>(null);
  const members = (oid: string) => (people ?? []).filter((p) => p.organizationId === oid);

  const save = async () => {
    if (!editing) return;
    const body = {
      name: editing.name.trim(),
      ...(editing.department.trim() ? { department: editing.department.trim() } : {}),
      ...(editing.domain.trim() ? { domain: editing.domain.trim().toLowerCase() } : {}),
    };
    const ok = editing.organizationId
      ? await update.run({ objectToModifyParameter: editing.organizationId!, ...body }, "保存しました。")
      : await create.run({ organizationId: newId("org"), ...body }, "会社を追加しました。");
    if (ok) setEditing(null);
  };

  return (
    <div className="awai-stack">
      {(orgs ?? []).length === 0 && <p className="o-empty awai-muted">会社・組織はまだありません。</p>}
      <ul className="o-list" aria-label="会社・組織">
        {(orgs ?? []).map((o) => (
          <li key={o.organizationId} className="o-pad awai-stack">
            <div className="o-row-item">
              <span>
                <span className="o-block">{o.name}</span>
                <span className="awai-caption awai-muted">{[o.department, o.domain].filter(Boolean).join("・")}</span>
              </span>
              <span className="o-row">
                <button type="button" className="awai-button awai-button--text" aria-label={`${o.name} を編集`} onClick={() => setEditing({ organizationId: o.organizationId, name: o.name ?? "", department: o.department ?? "", domain: o.domain ?? "" })}>編集</button>
                <button type="button" className="awai-button awai-button--text" aria-label={`${o.name} を削除`} onClick={() => setDeleting({ organizationId: o.organizationId, name: o.name ?? "" })}>削除</button>
              </span>
            </div>
            {members(o.organizationId).length > 0 && (
              <p className="o-chips">
                {members(o.organizationId).map((p) => <a key={p.personId} className="o-chip" href={href("person", p.personId)}>{p.displayName}</a>)}
              </p>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="awai-button awai-button--tonal" onClick={() => setEditing({ name: "", department: "", domain: "" })}>＋ 会社を追加</button>
      {editing && (
        <Dialog
          title={editing.organizationId ? "会社を編集" : "会社を追加"}
          onClose={() => setEditing(null)}
          actions={
            <>
              <button type="button" className="awai-button awai-button--text" onClick={() => setEditing(null)}>やめる</button>
              <button type="button" className="awai-button awai-button--primary" disabled={!editing.name.trim()} onClick={() => void save()}>保存</button>
            </>
          }
        >
          <div className="awai-field">
            <label htmlFor="o-name">会社の名前</label>
            <input id="o-name" className="o-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </div>
          <div className="awai-field">
            <label htmlFor="o-dept">部署</label>
            <input id="o-dept" className="o-input" value={editing.department} onChange={(e) => setEditing({ ...editing, department: e.target.value })} />
          </div>
          <div className="awai-field">
            <label htmlFor="o-domain">ドメイン（例: example.com）</label>
            <input id="o-domain" className="o-input" value={editing.domain} onChange={(e) => setEditing({ ...editing, domain: e.target.value })} />
          </div>
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog
          title={`「${deleting.name}」を削除しますか？`}
          message={members(deleting.organizationId).length ? "まだこの会社の人がいます。先に連絡先から会社を外してください。" : "この会社の情報を消します。"}
          confirmLabel="削除"
          destructive
          onCancel={() => setDeleting(null)}
          onConfirm={() => void remove.run({ objectToDeleteParameter: deleting.organizationId }, "削除しました。").then((ok) => ok && setDeleting(null))}
        />
      )}
    </div>
  );
}
