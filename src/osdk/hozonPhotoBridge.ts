// Typed Hozon file picker seam and OSDK update-person wiring for contacts photos (AWAI-4516 S4).
// Browser-safe: zero node:* or osdk/runtime.mts imports.

export const SAFE_HOZON_FILE_ID = /^[A-Za-z0-9._:@-]{1,160}$/;

export const ALLOWED_PHOTO_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const FORBIDDEN_HOST_RE = /(^|[.@])gftd(\.|$)/i;
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_LOCAL_BLOB_RE = /^blob:(?:https?:\/\/(?:localhost|127\.0\.0\.1|ontology\.awai\.local)(?::\d+)?\/|null\/)[A-Za-z0-9-]+$/i;

export function isValidHozonFileId(value: unknown): value is string {
  return typeof value === "string" && SAFE_HOZON_FILE_ID.test(value) && !FORBIDDEN_HOST_RE.test(value);
}

export function isSupportedPhotoMime(mimeType: unknown): boolean {
  if (mimeType === undefined) return true;
  return typeof mimeType === "string" && ALLOWED_PHOTO_MIME_TYPES.has(mimeType.toLowerCase());
}

export function isSafeAvatarPreviewUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  return SAFE_DATA_IMAGE_RE.test(url) || SAFE_LOCAL_BLOB_RE.test(url);
}

export interface HozonPhotoFile {
  readonly fileId: string;
  readonly fileName?: string;
  readonly mimeType?: string;
  readonly previewUrl?: string;
}

export type HozonPickResult =
  | { readonly status: "selected"; readonly fileId: string }
  | { readonly status: "cancelled" }
  | { readonly status: "unavailable"; readonly reason: string };

export interface HozonPhotoBridge {
  pickPhoto(): Promise<HozonPickResult>;
  resolvePhoto(fileId: string): Promise<HozonPhotoFile | null>;
  hasFile(fileId: string): boolean;
  listPhotos?(): readonly HozonPhotoFile[];
}

export interface PersonPhotoRecord {
  readonly personId: string;
  readonly displayName: string;
  readonly photoFileId?: string | null;
  readonly state?: string;
}

export interface UpdatePersonActionResult {
  readonly ok: boolean;
  readonly failures: readonly string[];
  readonly validationDigest?: string;
  readonly record?: Readonly<Record<string, unknown>>;
}

export interface ContactsActionRuntime {
  apply(
    actionApiName: string,
    mode: "VALIDATE_ONLY" | "VALIDATE_AND_EXECUTE",
    params: Readonly<Record<string, unknown>>,
  ): UpdatePersonActionResult;
}

export interface PersonPhotoUpdateResult {
  readonly ok: boolean;
  readonly photoFileId: string | null;
  readonly validationDigest?: string;
  readonly failures: readonly string[];
  readonly errorMessage?: string;
}

export interface PersonPhotoActions {
  setPhoto(personId: string, photoFileId: string): Promise<PersonPhotoUpdateResult>;
  clearPhoto(personId: string): Promise<PersonPhotoUpdateResult>;
}

export function isRenderableHozonPhoto(
  file: HozonPhotoFile | null | undefined,
  expectedFileId: string,
): file is HozonPhotoFile & { readonly previewUrl: string } {
  return (
    file != null &&
    file.fileId === expectedFileId &&
    isValidHozonFileId(file.fileId) &&
    isSupportedPhotoMime(file.mimeType) &&
    isSafeAvatarPreviewUrl(file.previewUrl)
  );
}

const PHOTO_FAILURE_MESSAGES: Readonly<Record<string, string>> = {
  HOZON_BRIDGE_UNAVAILABLE: "ほぞん（Hozon）に接続できないため、写真を設定できません。",
  DANGLING_REFERENCE: "選択された写真がほぞんに見つかりませんでした。",
  INVALID_PHOTO_FILE_ID: "写真のファイルIDが正しくありません。",
  INVALID_PHOTO_FILE: "この画像形式またはURLは表示できません。",
  PERSON_NOT_ACTIVE: "この連絡先はゴミ箱にあるか、統合済みのため変更できません。",
  OBJECT_NOT_FOUND: "対象の連絡先が見つかりません。",
  GREEN_CROSS_EGRESS_FORBIDDEN: "外部への送信はこの端末では止められています。",
  ADR_0093_SECRET_PATTERN: "秘密情報のような文字列は保存できません。",
  ADR_0093_FORBIDDEN_KEY: "秘密情報は保存できません。",
  GFTD_ACCESS_FORBIDDEN: "その参照先は使えません。",
};

export function explainPhotoFailure(failures: readonly string[]): string {
  const first = failures[0] ?? "";
  const code = first.split(/[:\s(]/, 1)[0];
  return PHOTO_FAILURE_MESSAGES[code] ?? "写真を更新できませんでした。もう一度お試しください。";
}

function failResult(failures: readonly string[]): PersonPhotoUpdateResult {
  return {
    ok: false,
    photoFileId: null,
    failures,
    errorMessage: explainPhotoFailure(failures),
  };
}

export function createHozonExternalResolver(
  bridge: HozonPhotoBridge | null | undefined,
): (objectType: string, primaryKey: string) => boolean {
  return (objectType: string, primaryKey: string): boolean => {
    if (objectType !== "hozon.File" || !bridge || !isValidHozonFileId(primaryKey)) return false;
    try {
      return bridge.hasFile(primaryKey);
    } catch {
      return false;
    }
  };
}

export function createOsdkPersonPhotoActions(
  runtime: ContactsActionRuntime,
  bridge: HozonPhotoBridge | null | undefined,
): PersonPhotoActions {
  return {
    async setPhoto(personId: string, photoFileId: string): Promise<PersonPhotoUpdateResult> {
      if (!bridge) {
        return failResult(["HOZON_BRIDGE_UNAVAILABLE: Hozon bridge is required to set photoFileId"]);
      }
      if (!isValidHozonFileId(photoFileId)) {
        return failResult(['INVALID_PHOTO_FILE_ID: "photoFileId" must be a valid hozon.File primary key']);
      }

      let resolved: HozonPhotoFile | null;
      let exists: boolean;
      try {
        resolved = await bridge.resolvePhoto(photoFileId);
        exists = bridge.hasFile(photoFileId);
      } catch {
        return failResult(["HOZON_BRIDGE_UNAVAILABLE: Hozon bridge failed while resolving photo"]);
      }

      const dry = runtime.apply("update-person", "VALIDATE_ONLY", { personId, photoFileId });
      if (!dry.ok || !dry.validationDigest) {
        return failResult(dry.failures.length ? dry.failures : ["INVALID_PHOTO_FILE_ID: VALIDATE_ONLY failed"]);
      }

      if (!resolved || resolved.fileId !== photoFileId || !exists) {
        return failResult([`DANGLING_REFERENCE: "photoFileId" -> hozon.File(${photoFileId}) not found`]);
      }

      if (!isSupportedPhotoMime(resolved.mimeType) || (resolved.previewUrl !== undefined && !isSafeAvatarPreviewUrl(resolved.previewUrl))) {
        return failResult(["INVALID_PHOTO_FILE: unsupported photo MIME or unsafe preview URL"]);
      }

      const exec = runtime.apply("update-person", "VALIDATE_AND_EXECUTE", {
        personId,
        photoFileId,
        validationDigest: dry.validationDigest,
      });
      return {
        ok: exec.ok,
        photoFileId: exec.ok ? photoFileId : null,
        validationDigest: exec.validationDigest,
        failures: exec.failures,
        ...(exec.ok ? {} : { errorMessage: explainPhotoFailure(exec.failures) }),
      };
    },

    async clearPhoto(personId: string): Promise<PersonPhotoUpdateResult> {
      // Clearing does not require Hozon so broken/dangling references can always be removed.
      const dry = runtime.apply("update-person", "VALIDATE_ONLY", { personId, photoFileId: null });
      if (!dry.ok || !dry.validationDigest) {
        return failResult(dry.failures.length ? dry.failures : ["OBJECT_NOT_FOUND: VALIDATE_ONLY failed"]);
      }
      const exec = runtime.apply("update-person", "VALIDATE_AND_EXECUTE", {
        personId,
        photoFileId: null,
        validationDigest: dry.validationDigest,
      });
      return {
        ok: exec.ok,
        photoFileId: null,
        validationDigest: exec.validationDigest,
        failures: exec.failures,
        ...(exec.ok ? {} : { errorMessage: explainPhotoFailure(exec.failures) }),
      };
    },
  };
}

export class InMemoryHozonPhotoBridge implements HozonPhotoBridge {
  private readonly files = new Map<string, HozonPhotoFile>();
  private readonly onPick?: () => Promise<HozonPickResult> | HozonPickResult;

  constructor(
    initialFiles: readonly HozonPhotoFile[] = [],
    options: { readonly onPick?: () => Promise<HozonPickResult> | HozonPickResult } = {},
  ) {
    this.onPick = options.onPick;
    for (const file of initialFiles) {
      this.files.set(file.fileId, file);
    }
  }

  addFile(file: HozonPhotoFile): void {
    this.files.set(file.fileId, file);
  }

  deleteFile(fileId: string): boolean {
    return this.files.delete(fileId);
  }

  hasFile(fileId: string): boolean {
    return this.files.has(fileId);
  }

  async resolvePhoto(fileId: string): Promise<HozonPhotoFile | null> {
    return this.files.get(fileId) ?? null;
  }

  listPhotos(): readonly HozonPhotoFile[] {
    return [...this.files.values()];
  }

  async pickPhoto(): Promise<HozonPickResult> {
    if (this.onPick) return await this.onPick();
    const first = this.files.values().next();
    return first.done ? { status: "cancelled" } : { status: "selected", fileId: first.value.fileId };
  }
}

export function createInMemoryHozonBridge(
  initialFiles: readonly HozonPhotoFile[] = [],
  options?: { readonly onPick?: () => Promise<HozonPickResult> | HozonPickResult },
): InMemoryHozonPhotoBridge {
  return new InMemoryHozonPhotoBridge(initialFiles, options);
}
