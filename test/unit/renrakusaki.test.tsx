import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { SELF_IDENTITY_PREF } from "../../src/components/PersonDetail.tsx";
import { setup, waitLong } from "./helpers.tsx";

const openPerson = async (t: ReturnType<typeof setup>, name: RegExp | string, index = 0) => {
  const list = await screen.findByRole("list", { name: "連絡先の一覧" });
  await waitLong(() => expect(within(list).getAllByRole("link", { name: name }).length).toBeGreaterThan(index));
  await t.user.click(within(list).getAllByRole("link", { name: name })[index]);
  return screen.findByRole("heading", { level: 1 });
};

describe("Onboarding", () => {
  it("offers synthetic sample contacts when the list is empty", async () => {
    const t = setup({ seed: false });
    expect(await screen.findByText("連絡先はまだありません。")).toBeInTheDocument();
    await t.user.click(screen.getByRole("button", { name: "サンプルの連絡先で試す" }));
    expect(t.seeded()).toBe(1);
  });
});

describe("People list", () => {
  it("lists active people with the starred section", async () => {
    setup();
    const list = await screen.findByRole("list", { name: "連絡先の一覧" });
    await waitLong(() => expect(within(list).getAllByRole("link")).toHaveLength(4));
    const starred = await screen.findByRole("list", { name: "スター付きの連絡先" });
    expect(within(starred).getByText(/佐藤 花子/)).toBeInTheDocument();
  });

  it("searches by text and finds exact matches through findPersonByEmail / findPersonByPhone", async () => {
    const t = setup();
    const box = await screen.findByRole("searchbox", { name: "連絡先を検索" });
    await t.user.type(box, "サンプル商事");
    await waitLong(() => expect(within(screen.getByRole("list", { name: "連絡先の一覧" })).getAllByRole("link")).toHaveLength(1));
    await t.user.clear(box);
    await t.user.type(box, "suzuki@example.com");
    const exact = await screen.findByRole("list", { name: "ぴったり合う人" }, { timeout: 4000 });
    expect(within(exact).getByText(/鈴木 一郎/)).toBeInTheDocument();
    expect(t.runtime.engine.auditLog.some((e) => e.path === "queries/findPersonByEmail/execute")).toBe(true);
    await t.user.clear(box);
    await t.user.type(box, "+1 202 555 0103");
    const byPhone = await screen.findByRole("list", { name: "ぴったり合う人" }, { timeout: 4000 });
    await waitLong(() => expect(within(byPhone).getByText(/高橋 健/)).toBeInTheDocument());
    expect(t.runtime.engine.auditLog.some((e) => e.path === "queries/findPersonByPhone/execute")).toBe(true);
  });

  it("shows a group's members through membersOfGroup", async () => {
    const t = setup();
    await t.user.click(await screen.findByRole("link", { name: "仕事" }));
    const list = await screen.findByRole("list", { name: "グループの連絡先" }, { timeout: 4000 });
    expect(within(list).getAllByRole("link")).toHaveLength(1);
    expect(within(list).getByText(/鈴木 一郎/)).toBeInTheDocument();
  });
});

describe("Person detail", () => {
  it("shows email, phone, address, organization, notes and opens otegami / yotei", async () => {
    const t = setup();
    await openPerson(t, /鈴木 一郎/);
    expect(await screen.findByText("suzuki@example.com")).toBeInTheDocument();
    expect(screen.getByText("サンプル商事・営業部・課長")).toBeInTheDocument();
    await t.user.click(screen.getByRole("button", { name: "✉ メールを送る" }));
    expect(t.opened).toContainEqual({ app: "otegami", objectType: "mailto", primaryKey: "suzuki@example.com", view: "compose" });
    await t.user.click(screen.getByRole("button", { name: "メールのやりとり" }));
    expect(t.opened).toContainEqual({ app: "otegami", objectType: "renrakusaki.Person", primaryKey: "person-suzuki", view: "messages" });
    await t.user.click(screen.getByRole("button", { name: "予定に招待" }));
    expect(t.opened).toContainEqual({ app: "yotei", objectType: "renrakusaki.Person", primaryKey: "person-suzuki", view: "invite" });
  });

  it("shows the postal address and private notes", async () => {
    const t = setup();
    await openPerson(t, /佐藤 花子/, 0);
    expect(await screen.findByText(/〒100-0001 東京都 千代田区 サンプル町 1-2-3/)).toBeInTheDocument();
    expect(screen.getByText("誕生日は 4 月。お花が好き。")).toBeInTheDocument();
  });

  it("stars and unstars", async () => {
    const t = setup();
    await openPerson(t, /高橋 健/);
    await t.user.click(await screen.findByRole("button", { name: "スターを付ける" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-takahashi")?.isStarred).toBe(true));
    await t.user.click(await screen.findByRole("button", { name: "スターを外す" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-takahashi")?.isStarred).toBe(false));
  });

  it("adds to and removes from a group", async () => {
    const t = setup();
    await openPerson(t, /高橋 健/);
    await t.user.click(await screen.findByRole("button", { name: "＋ グループに入れる" }));
    const dialog = await screen.findByRole("dialog", { name: "グループに入れる" });
    await t.user.click(await within(dialog).findByRole("button", { name: "家族" }));
    await waitLong(() => expect(t.store("GroupMembership").some((m) => m.personId === "person-takahashi" && m.groupId === "group-family")).toBe(true));
    await t.user.click(await screen.findByRole("button", { name: "家族 から外す" }));
    await waitLong(() => expect(t.store("GroupMembership").some((m) => m.personId === "person-takahashi")).toBe(false));
  });

  it("trashes, restores and deletes forever", async () => {
    const t = setup();
    await openPerson(t, /高橋 健/);
    await t.user.click(await screen.findByRole("button", { name: "その他の操作" }));
    await t.user.click(screen.getByRole("button", { name: "ゴミ箱に移す" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-takahashi")?.state).toBe("trashed"));
    await t.user.click(await screen.findByRole("button", { name: "メニューを開く" }));
    await t.user.click(screen.getByRole("link", { name: "ゴミ箱" }));
    const trash = await screen.findByRole("list", { name: "連絡先の一覧" });
    await t.user.click(await within(trash).findByRole("link", { name: /高橋 健/ }));
    await t.user.click(await screen.findByRole("button", { name: "その他の操作" }));
    await t.user.click(screen.getByRole("button", { name: "元に戻す" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-takahashi")?.state).toBe("active"));
    await t.user.click(await screen.findByRole("button", { name: "その他の操作" }));
    await t.user.click(screen.getByRole("button", { name: "ゴミ箱に移す" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-takahashi")?.state).toBe("trashed"));
    await screen.findByRole("button", { name: "メニューを開く" }); // back on the list after trashing
    location.hash = "#/person/person-takahashi";
    await screen.findByText("この連絡先はゴミ箱にあります。");
    await t.user.click(await screen.findByRole("button", { name: "その他の操作" }));
    await t.user.click(await screen.findByRole("button", { name: "完全に削除" }));
    const confirm = await screen.findByRole("dialog", { name: "完全に削除しますか？" });
    await t.user.click(within(confirm).getByRole("button", { name: "完全に削除" }));
    await waitLong(() => expect(t.store("Person").some((p) => p.personId === "person-takahashi")).toBe(false));
    expect(t.store("EmailAddress").some((e) => e.personId === "person-takahashi")).toBe(false);
    expect(t.store("PhoneNumber").some((e) => e.personId === "person-takahashi")).toBe(false);
  });
});

describe("Sharing (KOTOBA-164 consent)", () => {
  it("asks for consent to exactly one recipient, then queues the share", async () => {
    const t = setup();
    await openPerson(t, /高橋 健/);
    await t.user.click(await screen.findByRole("button", { name: "その他の操作" }));
    await t.user.click(screen.getByRole("button", { name: "連絡先を共有" }));
    await t.user.type(await screen.findByLabelText("共有する相手のメールアドレス"), "friend@example.com");
    await t.user.click(screen.getByRole("button", { name: "共有を続ける" }));
    const consent = await screen.findByRole("dialog", { name: "外部への送信の確認" });
    expect(consent).toHaveClass("kotoba-client-consent");
    expect(within(consent).getByText(/friend@example.com/)).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 700));
    const allow = within(consent).getByRole("button", { name: "許可する" });
    expect(allow).toBeEnabled();
    await new Promise<void>((resolve) => {
      const fire = (type: string) => {
        const event = new MouseEvent(type, { bubbles: true, cancelable: true, view: window });
        Object.defineProperty(event, "isTrusted", { value: true });
        allow.dispatchEvent(event);
      };
      fire("pointerdown");
      fire("mousedown");
      fire("mouseup");
      fire("click");
      resolve();
    });
    await waitLong(() => expect(t.store("ContactShare")).toHaveLength(1));
    const share = t.store("ContactShare")[0];
    expect(share).toMatchObject({ personId: "person-takahashi", recipientAddress: "friend@example.com", state: "queued" });
    expect(t.store("TransmissionConsent").find((c) => c.consentId === share.consentId)?.actionScope).toBe("share-person");
    const order = t.runtime.engine.auditLog.filter((e) => e.actionApiName).map((e) => e.actionApiName);
    expect(order.indexOf("grant-transmission-consent")).toBeLessThan(order.indexOf("share-person"));
    // Revoking the queued share from the detail screen.
    await t.user.click(await screen.findByRole("button", { name: "friend@example.com への共有を取り消す" }));
    await waitLong(() => expect(t.store("ContactShare")[0].state).toBe("revoked"));
    document.querySelectorAll("dialog.kotoba-client-consent").forEach((d) => d.remove());
  });

  it("does not share or grant anything when the user stops at the consent step", async () => {
    const t = setup();
    await openPerson(t, /高橋 健/);
    await t.user.click(await screen.findByRole("button", { name: "その他の操作" }));
    await t.user.click(screen.getByRole("button", { name: "連絡先を共有" }));
    await t.user.type(await screen.findByLabelText("共有する相手のメールアドレス"), "friend@example.com");
    await t.user.click(screen.getByRole("button", { name: "共有を続ける" }));
    const consent = await screen.findByRole("dialog", { name: "外部への送信の確認" });
    expect(consent).toHaveClass("kotoba-client-consent");
    within(consent).getByRole("button", { name: "許可しない" }).click();
    expect(t.store("TransmissionConsent")).toHaveLength(0);
    expect(t.store("ContactShare")).toHaveLength(0);
    document.querySelectorAll("dialog.kotoba-client-consent").forEach((d) => d.remove());
  });

  it("the ontology refuses share-person without a consent", () => {
    const t = setup();
    const r = t.runtime.engine.hostRun("share-person", { shareId: "s1", personId: "person-sato", recipientAddress: "x@example.com" });
    expect(r.ok).toBe(false);
  });
});

describe("Edit and create", () => {
  it("edits a person's name, adds a phone and an address, and changes the email", async () => {
    const t = setup();
    await openPerson(t, /高橋 健/);
    await t.user.click(await screen.findByRole("link", { name: "編集" }));
    const nick = await screen.findByLabelText("ニックネーム");
    await t.user.type(nick, "けんちゃん");
    const email = screen.getByLabelText("メールアドレス 1");
    await t.user.clear(email);
    await t.user.type(email, "ken@example.com");
    await t.user.click(screen.getByRole("button", { name: "＋ 電話番号を足す" }));
    await t.user.type(screen.getByLabelText("電話番号 2"), "090-1234-5678");
    await t.user.click(screen.getByRole("button", { name: "＋ 住所を足す" }));
    await t.user.type(screen.getByLabelText("市区町村"), "横浜市");
    await t.user.click(screen.getAllByRole("button", { name: "保存" })[0]);
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-takahashi")?.nickname).toBe("けんちゃん"));
    await waitLong(() => expect(t.store("PostalAddress").some((a) => a.personId === "person-takahashi" && a.locality === "横浜市")).toBe(true));
    expect(t.store("EmailAddress").find((e) => e.personId === "person-takahashi")?.address).toBe("ken@example.com");
    expect(t.store("PhoneNumber").filter((p) => p.personId === "person-takahashi").map((p) => p.e164)).toContain("+819012345678");
    expect(await screen.findByText("「けんちゃん」")).toBeInTheDocument();
  });

  it("creates a person with a new organization", async () => {
    const t = setup();
    await t.user.click(await screen.findByRole("link", { name: "＋ 連絡先を作る" }));
    await t.user.type(await screen.findByLabelText("姓"), "伊藤");
    await t.user.type(screen.getByLabelText("名"), "さくら");
    await t.user.selectOptions(screen.getByLabelText("会社"), "__new");
    await t.user.type(await screen.findByLabelText("新しい会社の名前"), "見本工業");
    await t.user.type(screen.getByLabelText("メールアドレス 1"), "ito@example.com");
    await t.user.click(screen.getAllByRole("button", { name: "保存" })[0]);
    await waitLong(() => expect(t.store("Person").find((p) => p.displayName === "伊藤 さくら")).toBeTruthy());
    const p = t.store("Person").find((x) => x.displayName === "伊藤 さくら")!;
    expect(t.store("Organization").find((o) => o.organizationId === p.organizationId)?.name).toBe("見本工業");
    await waitLong(() => expect(t.store("EmailAddress").find((e) => e.personId === p.personId)?.address).toBe("ito@example.com"));
  });

  it("an otegami mailto launch opens the known person, or a new contact prefilled with the address", async () => {
    setup({ launch: { objectType: "mailto", primaryKey: "sato@example.com" } });
    expect(await screen.findByRole("heading", { level: 1, name: "佐藤 花子" }, { timeout: 4000 })).toBeInTheDocument();
  });

  it("an unknown mailto launch prefills a new contact", async () => {
    setup({ launch: { objectType: "mailto", primaryKey: "new@example.com" } });
    expect(await screen.findByRole("heading", { level: 1, name: "連絡先を作る" }, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByLabelText("メールアドレス 1")).toHaveValue("new@example.com");
  });
});

describe("Duplicates (possibleDuplicates + merge-persons)", () => {
  it("lists the duplicate pair once and merges it", async () => {
    const t = setup();
    await t.user.click(await screen.findByRole("link", { name: "重複の統合" }));
    const list = await screen.findByRole("list", { name: "重複の候補" });
    const merge = await within(list).findAllByRole("button", { name: /を統合$/ }, { timeout: 4000 });
    expect(merge).toHaveLength(1);
    await t.user.click(merge[0]);
    const dialog = await screen.findByRole("dialog", { name: "連絡先を統合" });
    await t.user.click(within(dialog).getByRole("button", { name: "統合する" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-sato-2")?.state).toBe("merged"));
    expect(t.store("EmailAddress").filter((e) => e.personId === "person-sato").map((e) => e.address).sort()).toEqual(["hanako.sato@example.com", "sato@example.com"]);
  });
});

describe("Groups and organizations", () => {
  it("creates, renames and deletes a group; system groups are read-only", async () => {
    const t = setup();
    location.hash = "#/groups";
    expect(await screen.findByText("緊急連絡先")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "緊急連絡先 を編集" })).toBeNull();
    await t.user.click(screen.getByRole("button", { name: "＋ グループを作る" }));
    await t.user.type(await screen.findByLabelText("グループの名前"), "友だち");
    await t.user.click(screen.getByRole("button", { name: "保存" }));
    await waitLong(() => expect(t.store("ContactGroup").some((g) => g.name === "友だち")).toBe(true));
    await t.user.click(await screen.findByRole("button", { name: "友だち を編集" }));
    const name = await screen.findByLabelText("グループの名前");
    await t.user.clear(name);
    await t.user.type(name, "古い友だち");
    await t.user.click(screen.getByRole("button", { name: "保存" }));
    await waitLong(() => expect(t.store("ContactGroup").some((g) => g.name === "古い友だち")).toBe(true));
    await t.user.click(await screen.findByRole("button", { name: "古い友だち を削除" }));
    await t.user.click(within((await screen.findAllByRole("dialog"))[0]).getByRole("button", { name: "削除" }));
    await waitLong(() => expect(t.store("ContactGroup").some((g) => g.name === "古い友だち")).toBe(false));
  });

  it("adds, edits and deletes an organization", async () => {
    const t = setup();
    location.hash = "#/orgs";
    expect(await screen.findByText("サンプル商事")).toBeInTheDocument();
    await t.user.click(screen.getByRole("button", { name: "＋ 会社を追加" }));
    await t.user.type(await screen.findByLabelText("会社の名前"), "見本電機");
    await t.user.click(screen.getByRole("button", { name: "保存" }));
    await waitLong(() => expect(t.store("Organization").some((o) => o.name === "見本電機")).toBe(true));
    await t.user.click(await screen.findByRole("button", { name: "見本電機 を編集" }));
    await t.user.type(await screen.findByLabelText("部署"), "開発部");
    await t.user.click(screen.getByRole("button", { name: "保存" }));
    await waitLong(() => expect(t.store("Organization").find((o) => o.name === "見本電機")?.department).toBe("開発部"));
    await screen.findByRole("button", { name: "見本電機 を削除" });
    if (screen.queryByRole("dialog", { name: "会社を編集" })) await t.user.click(within(screen.getByRole("dialog", { name: "会社を編集" })).getByRole("button", { name: "やめる" }));
    await t.user.click(await screen.findByRole("button", { name: "見本電機 を削除" }));
    await t.user.click(within((await screen.findAllByRole("dialog"))[0]).getByRole("button", { name: "削除" }));
    await waitLong(() => expect(t.store("Organization").some((o) => o.name === "見本電機")).toBe(false));
  });
});

describe("Awai network identity and settings", () => {
  it("registers my identity and a contact's identity, follows, unfollows and cleans up", async () => {
    const t = setup();
    location.hash = "#/settings";
    await t.user.type(await screen.findByLabelText("新しく登録するハンドル"), "watashi");
    await t.user.click(screen.getByRole("button", { name: "登録" }));
    await waitLong(() => expect(t.prefs.get(SELF_IDENTITY_PREF)).toBeTruthy());
    location.hash = "#/person/person-suzuki";
    await t.user.click(await screen.findByRole("button", { name: "＋ Awai ID を登録" }));
    await t.user.type(await screen.findByLabelText("ハンドル"), "@suzuki");
    await t.user.click(screen.getByRole("button", { name: "保存" }));
    await waitLong(() => expect(t.store("Person").find((p) => p.personId === "person-suzuki")?.identityId).toBeTruthy());
    await t.user.click(await screen.findByRole("button", { name: "フォローする" }, { timeout: 4000 }));
    await waitLong(() => expect(t.store("FollowRelationship").filter((f) => f.isRevoked === false)).toHaveLength(1));
    await t.user.click(await screen.findByRole("button", { name: "フォローをやめる" }, { timeout: 4000 }));
    await waitLong(() => expect(t.store("FollowRelationship")[0].isRevoked).toBe(true));
    await t.user.click(screen.getByRole("button", { name: "Awai ID を編集" }));
    const h = await screen.findByLabelText("ハンドル");
    await t.user.clear(h);
    await t.user.type(h, "ichiro");
    await t.user.click(screen.getByRole("button", { name: "保存" }));
    await waitLong(() => expect(t.store("ContactIdentity").some((i) => i.handle === "ichiro")).toBe(true));
    location.hash = "#/settings";
    await t.user.click(await screen.findByRole("button", { name: "@watashi → @ichiro の記録を消す" }, { timeout: 4000 }));
    await waitLong(() => expect(t.store("FollowRelationship")).toHaveLength(0));
    await t.user.click(await screen.findByRole("button", { name: "@watashi を削除" }));
    await t.user.click(within((await screen.findAllByRole("dialog"))[0]).getByRole("button", { name: "削除" }));
    await waitLong(() => expect(t.store("ContactIdentity").some((i) => i.handle === "watashi")).toBe(false));
    await waitLong(() => expect(t.prefs.get(SELF_IDENTITY_PREF)).toBeUndefined());
  });

  it("lists consents and revokes an unused one", async () => {
    const t = setup();
    const r = t.runtime.engine.hostRun("grant-transmission-consent", {
      consentId: "consent-x",
      actionScope: "share-person",
      recipientSetSha256: "a".repeat(64),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    expect(r.ok).toBe(true);
    location.hash = "#/settings";
    await t.user.click(await screen.findByRole("button", { name: "この同意を取り消す" }, { timeout: 4000 }));
    await waitLong(() => expect(t.store("TransmissionConsent")[0].state).toBe("revoked"));
  });
});
