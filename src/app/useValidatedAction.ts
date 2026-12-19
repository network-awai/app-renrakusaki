import { useCallback } from "react";
import { useOsdkAction } from "@osdk/react";
import { useNotify } from "./services.tsx";

type ActionHook = ReturnType<typeof useOsdkAction<any>>;
type Params = Record<string, unknown>;

function validationFailure(response: unknown): string | undefined {
  const value = response as { result?: string; submissionCriteria?: Array<{ configuredFailureMessage?: string }> } | null;
  if (value?.result === "VALID") return undefined;
  const messages = (value?.submissionCriteria ?? []).map((criterion) => criterion.configuredFailureMessage).filter(Boolean);
  return messages.length ? messages.join(" ") : "操作を確認できませんでした。入力内容を見直してください。";
}

/**
 * Runs an OSDK action only after the server-side validation receipt says VALID.
 * The validated digest is sent back by @osdk/client on applyAction, so an action
 * never reaches the mutation path without the VALIDATE_ONLY -> VALIDATE_AND_EXECUTE pair.
 */
export function useValidatedAction(action: ActionHook) {
  const notify = useNotify();
  const run = useCallback(
    async (params: Params, done?: string): Promise<boolean> => {
      try {
        const validation = await action.validateAction(params as never);
        const failure = validationFailure(validation);
        if (failure) {
          notify(failure, "error");
          return false;
        }
        await action.applyAction(params as never);
        if (done) notify(done);
        return true;
      } catch (error) {
        const message = validationFailure((error as { validation?: unknown })?.validation) ?? "操作できませんでした。もう一度お試しください。";
        notify(message, "error");
        return false;
      }
    },
    [action, notify],
  );
  return { run, isPending: action.isPending };
}
