package network.awai.renrakusaki

import android.content.Intent
import android.content.res.Configuration
import android.os.Bundle
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import network.awai.shell.AwaiShellPlugin
import network.awai.systembars.SystemBars
import kotlin.math.max

// Same window handling as app-yotei: pad the edge-to-edge content by the system bars, cutout and
// keyboard, and colour the bars to match the page (AWAI-3440, AWAI-3393).
class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    AwaiShellPlugin.capture(intent)
    super.onCreate(savedInstanceState)
    val content = findViewById<View>(android.R.id.content)
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
      val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
      view.setPadding(bars.left, bars.top, bars.right, max(bars.bottom, ime.bottom))
      insets
    }
    SystemBars.applyForUiMode(this, resources.configuration)
    ViewCompat.requestApplyInsets(content)
  }

  // singleTask: a sibling app opening us on another object arrives here; the UI picks it up on focus.
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    AwaiShellPlugin.capture(intent)
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    SystemBars.applyForUiMode(this, newConfig)
  }
}
