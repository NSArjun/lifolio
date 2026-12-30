package app.lifolio.tracker;

import android.content.Intent;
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
        super.onCreate(savedInstanceState);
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
