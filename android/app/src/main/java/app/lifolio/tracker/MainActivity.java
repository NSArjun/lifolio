package app.lifolio.tracker;

import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import app.lifolio.tracker.widgets.BaseWidget;
import app.lifolio.tracker.widgets.LifolioWidgetsPlugin;
import app.lifolio.tracker.widgets.WidgetStore;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LifolioWidgetsPlugin.class);
        registerPlugin(SystemBarsPlugin.class);
        super.onCreate(savedInstanceState);
        // Until the web app reports its theme, follow the system setting.
        int night = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        SystemBars.apply(this, night == Configuration.UI_MODE_NIGHT_YES);
        // Opened from a widget: the web app asks for this route once it has loaded.
        String route = getIntent().getStringExtra(BaseWidget.EXTRA_ROUTE);
        if (route != null) WidgetStore.setPendingRoute(this, route);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String route = intent.getStringExtra(BaseWidget.EXTRA_ROUTE);
        if (route == null || bridge == null) return;
        String js = "window.__lifolioNavigate && window.__lifolioNavigate(" + JSONObject.quote(route) + ")";
        bridge.getWebView().post(() -> bridge.getWebView().evaluateJavascript(js, null));
    }
}
