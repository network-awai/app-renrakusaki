import { useEffect, useRef, useState } from "react";
import {
  explainPhotoFailure,
  isRenderableHozonPhoto,
  isValidHozonFileId,
  type HozonPhotoBridge,
  type HozonPhotoFile,
  type PersonPhotoActions,
  type PersonPhotoRecord,
} from "../osdk/hozonPhotoBridge.ts";

export type AvatarDisplayState = "loading" | "photo" | "fallback" | "dangling" | "bridge-unavailable";

export interface PersonAvatarProps {
  readonly displayName: string;
  readonly photoFileId?: string | null;
  readonly hozonBridge?: HozonPhotoBridge | null;
  readonly size?: "default" | "big";
  readonly onResolutionChange?: (state: AvatarDisplayState, file: HozonPhotoFile | null) => void;
}

export function PersonAvatar({
  displayName,
  photoFileId,
  hozonBridge = null,
  size = "default",
  onResolutionChange,
}: PersonAvatarProps) {
  const initial = displayName.trim().slice(0, 1) || "?";
  const [resolution, setResolution] = useState<{
    key: string;
    state: AvatarDisplayState;
    file: (HozonPhotoFile & { readonly previewUrl: string }) | null;
  }>({ key: "", state: "fallback", file: null });
  const [imgErrorKey, setImgErrorKey] = useState<string | null>(null);
  const callbackRef = useRef(onResolutionChange);
  callbackRef.current = onResolutionChange;

  const lookupKey = photoFileId ?? "";
  const validId = Boolean(photoFileId) && isValidHozonFileId(photoFileId);

  useEffect(() => {
    setImgErrorKey(null);
    if (!photoFileId) {
      setResolution({ key: "", state: "fallback", file: null });
      return;
    }
    if (!validId) {
      setResolution({ key: lookupKey, state: "dangling", file: null });
      return;
    }
    if (!hozonBridge) {
      setResolution({ key: lookupKey, state: "bridge-unavailable", file: null });
      return;
    }

    let cancelled = false;
    setResolution({ key: lookupKey, state: "loading", file: null });
    void (async () => {
      try {
        const file = await hozonBridge.resolvePhoto(photoFileId);
        if (cancelled) return;
        if (isRenderableHozonPhoto(file, photoFileId)) {
          setResolution({ key: lookupKey, state: "photo", file });
        } else {
          setResolution({ key: lookupKey, state: "dangling", file: null });
        }
      } catch {
        if (!cancelled) {
          setResolution({ key: lookupKey, state: "dangling", file: null });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [photoFileId, validId, hozonBridge, lookupKey]);

  let effectiveState: AvatarDisplayState;
  let effectiveFile: (HozonPhotoFile & { readonly previewUrl: string }) | null = null;
  if (!photoFileId) {
    effectiveState = "fallback";
  } else if (!validId) {
    effectiveState = "dangling";
  } else if (!hozonBridge) {
    effectiveState = "bridge-unavailable";
  } else if (resolution.key !== lookupKey) {
    effectiveState = "loading";
  } else if (resolution.state === "photo" && imgErrorKey === lookupKey) {
    effectiveState = "dangling";
  } else {
    effectiveState = resolution.state;
    if (effectiveState === "photo") effectiveFile = resolution.file;
  }

  useEffect(() => {
    callbackRef.current?.(effectiveState, effectiveState === "photo" ? effectiveFile : null);
  }, [effectiveState, effectiveFile]);

  const className = `o-avatar${size === "big" ? " o-avatar--big" : ""}`;

  return (
    <span className={className} data-avatar-state={effectiveState}>
      {effectiveState === "photo" && effectiveFile ? (
        <img
          className="o-avatar-img"
          src={effectiveFile.previewUrl}
          alt={`${displayName}の写真`}
          onError={() => setImgErrorKey(lookupKey)}
        />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
    </span>
  );
}

export interface PersonPhotoPickerProps {
  readonly person: PersonPhotoRecord;
  readonly actions: PersonPhotoActions;
  readonly hozonBridge?: HozonPhotoBridge | null;
  readonly onUpdated?: (photoFileId: string | null) => void;
}

export function PersonPhotoPicker({
  person,
  actions,
  hozonBridge = null,
  onUpdated,
}: PersonPhotoPickerProps) {
  const [currentPhotoFileId, setCurrentPhotoFileId] = useState<string | null>(person.photoFileId ?? null);
  const [avatarState, setAvatarState] = useState<AvatarDisplayState>(person.photoFileId ? "loading" : "fallback");
  const [resolvedFile, setResolvedFile] = useState<HozonPhotoFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setCurrentPhotoFileId(person.photoFileId ?? null);
  }, [person.personId, person.photoFileId]);

  const isActive = person.state === undefined || person.state === "active";

  const handleResolutionChange = (state: AvatarDisplayState, file: HozonPhotoFile | null) => {
    setAvatarState(state);
    setResolvedFile(file);
  };

  const handlePick = async () => {
    if (!hozonBridge) {
      setErrorMessage(explainPhotoFailure(["HOZON_BRIDGE_UNAVAILABLE"]));
      return;
    }
    setErrorMessage(null);
    setStatusMessage(null);
    setBusy(true);
    try {
      const picked = await hozonBridge.pickPhoto();
      if (picked.status === "cancelled") return;
      if (picked.status === "unavailable") {
        setErrorMessage(explainPhotoFailure(["HOZON_BRIDGE_UNAVAILABLE"]));
        return;
      }
      const result = await actions.setPhoto(person.personId, picked.fileId);
      if (result.ok) {
        setCurrentPhotoFileId(picked.fileId);
        setStatusMessage("写真を設定しました。");
        onUpdated?.(picked.fileId);
      } else {
        setErrorMessage(result.errorMessage ?? explainPhotoFailure(result.failures));
      }
    } catch {
      setErrorMessage(explainPhotoFailure(["HOZON_BRIDGE_UNAVAILABLE"]));
    } finally {
      setBusy(false);
    }
  };

  const handleClear = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusy(true);
    try {
      const result = await actions.clearPhoto(person.personId);
      if (result.ok) {
        setCurrentPhotoFileId(null);
        setStatusMessage("写真を外しました。");
        onUpdated?.(null);
      } else {
        setErrorMessage(result.errorMessage ?? explainPhotoFailure(result.failures));
      }
    } catch {
      setErrorMessage(explainPhotoFailure(["INTERNAL_ERROR"]));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="o-photo-picker"
      aria-label="連絡先の写真"
      data-hozon-bridge={hozonBridge ? "available" : "absent"}
    >
      <PersonAvatar
        displayName={person.displayName}
        photoFileId={currentPhotoFileId}
        hozonBridge={hozonBridge}
        size="big"
        onResolutionChange={handleResolutionChange}
      />
      <div className="o-photo-picker-actions">
        <button
          type="button"
          className="awai-button awai-button--tonal"
          disabled={!isActive || !hozonBridge || busy}
          onClick={() => void handlePick()}
        >
          ほぞんから写真を選ぶ
        </button>
        {currentPhotoFileId && (
          <button
            type="button"
            className="awai-button awai-button--text"
            disabled={!isActive || busy}
            onClick={() => void handleClear()}
          >
            写真を外す
          </button>
        )}
      </div>
      {!hozonBridge && (
        <p className="o-photo-picker-status" role="status">
          ほぞん（Hozon）に接続できないため、写真を選択できません。
        </p>
      )}
      {hozonBridge && currentPhotoFileId && avatarState === "dangling" && (
        <p className="o-photo-picker-status" role="status">
          選択された写真がほぞんに見つかりません（初期表示に切り替えました）。
        </p>
      )}
      {avatarState === "photo" && resolvedFile?.fileName && (
        <p className="o-photo-picker-status">{resolvedFile.fileName}</p>
      )}
      {statusMessage && (
        <p className="o-photo-picker-status" role="status">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p className="o-photo-picker-error" role="alert">
          {errorMessage}
        </p>
      )}
    </section>
  );
}
