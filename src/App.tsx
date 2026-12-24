import type { Client } from "@osdk/client";
import { OsdkProvider } from "@osdk/react";
import { OsdkThemeProvider } from "@osdk/react-components/experimental/theme";
import { bind_native } from "@awai/ui/react";
import { useEffect } from "react";
import { RenrakusakiScreen } from "./RenrakusakiScreen.js";
import { AwaiProvider } from "./awai-osdk/osdk.js";
import type { LocalOsdkEngine } from "./osdk/generatedEngine.js";
export interface AppProps { client: Client; engine: LocalOsdkEngine; me?: string }
export function App({ client, engine, me = "local-user" }: AppProps) { useEffect(() => bind_native(document.documentElement), []); return <OsdkThemeProvider defaultTheme="system"><OsdkProvider client={client}><AwaiProvider client={client} engine={engine} me={me}>{engine.journalUnreadable ? <div className="awai-status" role="alert"><span>保存内容を読めません。元のデータは保持し、上書きを停止しました。</span><button type="button" className="awai-button awai-button--text" onClick={() => window.location.reload()}>再読み込みする</button></div> : null}<RenrakusakiScreen /></AwaiProvider></OsdkProvider></OsdkThemeProvider>; }

