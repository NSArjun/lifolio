package app.lifolio.tracker.widgets;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Bridge for the web app: push snapshots, read the widget-tap route, pin widgets. */
@CapacitorPlugin(name = "LifolioWidgets")
public class LifolioWidgetsPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        String data = call.getString("data");
        if (data == null) { call.reject("data is required"); return; }
        WidgetStore.save(getContext(), data);
        BaseWidget.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void getLaunchRoute(PluginCall call) {
        JSObject r = new JSObject();
        String route = WidgetStore.takePendingRoute(getContext());
        if (route != null) r.put("route", route);
        call.resolve(r);
    }

    @PluginMethod
    public void pin(PluginCall call) {
        JSObject r = new JSObject();
        Class<?> k;
        switch (call.getString("kind", "")) {
            case "habits": k = HabitsWidget.class; break;
            case "tasks": k = TasksWidget.class; break;
            case "stats": k = StatsWidget.class; break;
            case "quote": k = QuoteWidget.class; break;
            default: call.reject("unknown widget"); return;
        }
        boolean ok = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager mgr = AppWidgetManager.getInstance(getContext());
            if (mgr.isRequestPinAppWidgetSupported()) ok = mgr.requestPinAppWidget(new ComponentName(getContext(), k), null, null);
        }
        r.put("requested", ok);
        call.resolve(r);
    }
}
