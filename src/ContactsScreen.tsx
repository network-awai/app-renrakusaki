import { Container, Heading, Stack } from "@awai/ui/react";
import { ContactsApp } from "./components/ContactsApp.tsx";
import { ScreenStateView, type ScreenState } from "./components/ScreenState.tsx";

export interface ContactsScreenProps {
  forcedState?: ScreenState;
}

/** The migrated contacts surface: full list/detail flow plus reviewable six-state states. */
export function ContactsScreen({ forcedState }: ContactsScreenProps) {
  if (forcedState) {
    return (
      <Container className="awai-shell" data-state={forcedState}>
        <Stack>
          <Heading level={1}>連絡先</Heading>
          <ScreenStateView state={forcedState} />
        </Stack>
      </Container>
    );
  }
  return <ContactsApp />;
}
