// Awai Shell host v1 carrier for Renrakusaki (Tauri v3). The app keeps its data in the WebView's
// app-private storage (on-device ontology runtime); the host only opens sibling Awai apps through
// Android intents. No network, filesystem, installer or shell capability is exposed.
#[cfg(target_os = "android")]
struct AwaiShell(tauri::plugin::PluginHandle<tauri::DynRuntime>);

const APPS: [&str; 4] = ["otegami", "renrakusaki", "hozon", "yotei"];

fn safe(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 160
        && value.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | ':' | '@' | '-'))
}

#[tauri::command]
fn awai_host_info() -> serde_json::Value {
    serde_json::json!({"schema": "awai.shell.host.v1", "app": "renrakusaki", "openApp": cfg!(target_os = "android")})
}

#[tauri::command]
async fn awai_open_app(
    _app: tauri::AppHandle,
    app: String,
    object_type: String,
    primary_key: String,
    view: Option<String>,
) -> Result<(), String> {
    if !APPS.contains(&app.as_str()) || !safe(&object_type) || !safe(&primary_key) || view.as_deref().is_some_and(|v| !safe(v)) {
        return Err("refused".into());
    }
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        let _: serde_json::Value = _app
            .state::<AwaiShell>()
            .0
            .run_mobile_plugin_async(
                "openApp",
                serde_json::json!({"app": app, "objectType": object_type, "primaryKey": primary_key, "view": view.unwrap_or_default()}),
            )
            .await
            .map_err(|e| if e.to_string().contains("not-installed") { "not-installed".to_string() } else { "refused".to_string() })?;
        return Ok(());
    }
    #[cfg(not(target_os = "android"))]
    Err("no-host".into())
}

#[tauri::command]
async fn awai_launch_target(_app: tauri::AppHandle) -> Result<Option<serde_json::Value>, String> {
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        let result: serde_json::Value = _app
            .state::<AwaiShell>()
            .0
            .run_mobile_plugin_async("launchTarget", serde_json::json!({}))
            .await
            .map_err(|_| "launch-target-failed")?;
        return Ok(result.get("target").filter(|v| v.is_object()).cloned());
    }
    #[cfg(not(target_os = "android"))]
    Ok(None)
}

fn journal_dir(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    use tauri::Manager;
    Ok(app.path().app_data_dir().map_err(|_| "journal-io-failed")?.join("journal"))
}

#[tauri::command]
async fn awai_journal_read(app: tauri::AppHandle) -> Result<Option<String>, String> {
    awai_journal::read(&journal_dir(&app)?)
}

/// Returns only after the journal is on disk (AWAI-4391).
#[tauri::command]
async fn awai_journal_write(app: tauri::AppHandle, journal: String) -> Result<(), String> {
    awai_journal::write(&journal_dir(&app)?, &journal)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .runtime(tauri_runtime_wry::Wry::default())
        .plugin(
            tauri::plugin::Builder::<tauri::DynRuntime, ()>::new("awai-shell")
                .setup(|_app, _api| {
                    #[cfg(target_os = "android")]
                    {
                        use tauri::Manager;
                        let handle = _api.register_android_plugin("network.awai.shell", "AwaiShellPlugin")?;
                        _app.manage(AwaiShell(handle));
                    }
                    Ok(())
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![awai_host_info, awai_open_app, awai_launch_target, awai_journal_read, awai_journal_write])
        .run(tauri::generate_context!())
        .expect("Renrakusaki initialization failed");
}
