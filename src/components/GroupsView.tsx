import { useState } from "react";
import { useOsdkAction, useOsdkObjects } from "@osdk/react";
import { ContactGroup, GroupMembership, createContactGroup, deleteContactGroup, updateContactGroup } from "@renrakusaki/osdk";
import { href, useServices } from "../app/services.tsx";
import { useValidatedAction } from "../app/useValidatedAction.ts";
import { ConfirmDialog, Dialog } from "./Dialog.tsx";

type Editing = { groupId?: string; name: string; description: string };

export function GroupsView() {
  const { newId } = useServices();
  const { data: groups } = useOsdkObjects(ContactGroup, { orderBy: { name: "asc" } });
  const { data: memberships } = useOsdkObjects(GroupMembership, {});
  const create = useValidatedAction(useOsdkAction(createContactGroup));
  const update = useValidatedAction(useOsdkAction(updateContactGroup));
  const remove = useValidatedAction(useOsdkAction(deleteContactGroup));
  const [editing, setEditing] = useState<Editing | null>(null);
  const [deleting, setDeleting] = useState<{ groupId: string; name: string } | null>(null);
  const count = (gid: string) => (memberships ?? []).filter((m) => m.groupId === gid).length;

  const save = async () => {
    if (!editing) return;
    const name = editing.name.trim();
    const description = editing.description.trim();
    const ok = editing.groupId
      ? await update.run({ objectToModifyParameter: editing.groupId!, name, ...(description ? { description } : {}) }, "グループを保存しました。")
      : await create.run({ groupId: newId("group"), name, kind: "user", ...(description ? { description } : {}) }, "グループを作りました。");
    if (ok) setEditing(null);
  };

  return (
    <div className="awai-stack">
      <ul className="o-list" aria-label="グループ">
        {(groups ?? []).map((g) => (
          <li key={g.groupId} className="o-row-item o-pad">
            <a href={href("group", g.groupId)}>
              <span className="o-block">{g.name}</span>
              <span className="awai-caption awai-muted">{count(g.groupId)} 人{g.kind === "system" ? "・最初からあるグループ" : ""}</span>
            </a>
            {g.kind !== "system" && (
              <span className="o-row">
                <button type="button" className="awai-button awai-button--text" aria-label={`${g.name} を編集`} onClick={() => setEditing({ groupId: g.groupId, name: g.name ?? "", description: g.description ?? "" })}>編集</button>
                <button type="button" className="awai-button awai-button--text" aria-label={`${g.name} を削除`} onClick={() => setDeleting({ groupId: g.groupId, name: g.name ?? "" })}>削除</button>
              </span>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="awai-button awai-button--tonal" onClick={() => setEditing({ name: "", description: "" })}>＋ グループを作る</button>
      {editing && (
        <Dialog
          title={editing.groupId ? "グループを編集" : "グループを作る"}
          onClose={() => setEditing(null)}
          actions={
            <>
              <button type="button" className="awai-button awai-button--text" onClick={() => setEditing(null)}>やめる</button>
              <button type="button" className="awai-button awai-button--primary" disabled={!editing.name.trim()} onClick={() => void save()}>保存</button>
            </>
          }
        >
          <div className="awai-field">
            <label htmlFor="g-name">グループの名前</label>
            <input id="g-name" className="o-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </div>
          <div className="awai-field">
            <label htmlFor="g-desc">説明</label>
            <input id="g-desc" className="o-input" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </div>
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog
          title={`「${deleting.name}」を削除しますか？`}
          message={count(deleting.groupId) ? "まだ人が入っています。先にみんなをグループから外してください。" : "連絡先そのものは消えません。"}
          confirmLabel="削除"
          destructive
          onCancel={() => setDeleting(null)}
          onConfirm={() => void remove.run({ objectToDeleteParameter: deleting.groupId }, "グループを削除しました。").then(() => setDeleting(null))}
        />
      )}
    </div>
  );
}
