import type { Client } from "@osdk/client";
import { OsdkProvider } from "@osdk/react";
import { OsdkThemeProvider } from "@osdk/react-components/experimental/theme";
import { bind_native } from "@awai/ui/react";
import { useEffect } from "react";
import { ServicesProvider, type Services } from "./app/services.tsx";
import { ContactsScreen } from "./ContactsScreen.tsx";

export interface AppProps {
  readonly client: Client;
  readonly services: Services;
}

export function App({ client, services }: AppProps) {
  useEffect(() => bind_native(document.documentElement), []);
  return (
    <OsdkThemeProvider defaultTheme="system">
      <OsdkProvider client={client}>
        <ServicesProvider services={services}>
          <div className="awai-ui o-root"><ContactsScreen /></div>
        </ServicesProvider>
      </OsdkProvider>
    </OsdkThemeProvider>
  );
}
