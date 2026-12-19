import { ActionButton, SkeletonBar } from "@osdk/react-components/primitives";
import { Card, Heading, Status, Stack } from "@awai/ui/react";

export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";

const COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "連絡先を読み込んでいます。", detail: "読み込みが終わるまで、件数や名前は表示しません。" },
  empty: { title: "連絡先はまだありません。", detail: "最初の連絡先を追加すると、ここに表示されます。" },
  denied: { title: "連絡先を表示できません。", detail: "この端末では、連絡先を表示する許可がありません。" },
  error: { title: "連絡先を読み込めませんでした。", detail: "通信を確認して、もう一度お試しください。" },
  stale: { title: "連絡先が古い可能性があります。", detail: "読み込み済みの内容は残していますが、最新とは確認できません。" },
  unknown: { title: "連絡先の状態を確認できません。", detail: "値が未確認のため、件数や内容は表示しません。" },
};

export function stateFromError(error: unknown): ScreenState {
  const status = (error as { status?: number; code?: string } | null)?.status;
  const code = (error as { code?: string } | null)?.code;
  if (status === 401 || status === 403 || code === "PERMISSION_DENIED" || code === "DENIED") return "denied";
  if (status === 503 || status === 504 || code === "STALE") return "stale";
  if (status === 502 || code === "UNKNOWN") return "unknown";
  return "error";
}

export function ScreenStateView({ state, onRetry }: { state: ScreenState; onRetry?: () => void }) {
  const copy = COPY[state];
  return (
    <Card className="o-state-card" data-state={state}>
      <Stack>
        <Status>{state}</Status>
        <Heading level={2}>{copy.title}</Heading>
        <p>{copy.detail}</p>
        {state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}
        {(state === "error" || state === "stale" || state === "unknown") && onRetry ? <ActionButton variant="primary" onClick={onRetry}>再読み込み</ActionButton> : null}
      </Stack>
    </Card>
  );
}

export function ScreenState({ state, onRetry }: { state: ScreenState; onRetry?: () => void }) {
  return <ScreenStateView state={state} onRetry={onRetry} />;
}
