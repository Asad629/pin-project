const { withMainApplication } = require("@expo/config-plugins");

const WEBVIEW_IMPORT = "import android.webkit.WebView";
const DEBUG_CALL = "WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)";

function addWebViewDebuggingGate(contents) {
  if (contents.includes("setWebContentsDebuggingEnabled")) {
    return contents;
  }

  let updated = contents;

  if (!updated.includes(WEBVIEW_IMPORT)) {
    if (updated.includes("import android.app.Application")) {
      updated = updated.replace(
        "import android.app.Application",
        `import android.app.Application\nimport android.webkit.WebView`,
      );
    } else {
      updated = updated.replace(
        /(package [^\n]+\n\n)/,
        `$1${WEBVIEW_IMPORT}\n`,
      );
    }
  }

  if (updated.includes("override fun onCreate()")) {
    updated = updated.replace(
      /override fun onCreate\(\) \{\n(\s*)super\.onCreate\(\)/,
      `override fun onCreate() {\n$1super.onCreate()\n$1${DEBUG_CALL}`,
    );
  } else {
    updated = updated.replace(
      /super\.onCreate\(\);?/,
      (match) => `${match}\n    ${DEBUG_CALL};`,
    );
  }

  return updated;
}

/** Disable Android WebView remote debugging in release (BuildConfig.DEBUG only). */
function withDisableWebViewRemoteDebugging(config) {
  return withMainApplication(config, (config) => {
    config.modResults.contents = addWebViewDebuggingGate(
      config.modResults.contents,
    );
    return config;
  });
}

module.exports = withDisableWebViewRemoteDebugging;
