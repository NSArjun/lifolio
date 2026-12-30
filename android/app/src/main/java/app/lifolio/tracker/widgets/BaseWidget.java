package app.lifolio.tracker.widgets;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.widget.RemoteViews;
import app.lifolio.tracker.MainActivity;
import org.json.JSONObject;

/** Shared plumbing for the four Lifolio home-screen widgets. */
public abstract class BaseWidget extends AppWidgetProvider {
    public static final String EXTRA_ROUTE = "lifolio_route";
    static final int CREAM = Color.parseColor("#FBF5E6");
    static final int MUTED = Color.parseColor("#A9A398");

    static final Class<?>[] ALL = { HabitsWidget.class, TasksWidget.class, StatsWidget.class, QuoteWidget.class };

    /** The app's pastel tokens, so habit colours match the app. */
    static int color(String key) {
        switch (key == null ? "" : key) {
            case "butter": return Color.parseColor("#F7D86B");
            case "bubblegum": return Color.parseColor("#F4A6C8");
            case "sky": return Color.parseColor("#9DBEEB");
            case "sage": return Color.parseColor("#A8B97A");
            case "coral": return Color.parseColor("#F59A7C");
            case "mint": return Color.parseColor("#7CCBB0");
            default: return CREAM;
        }
    }

    protected abstract RemoteViews build(Context c, JSONObject s, boolean stale);

    @Override
    public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
        JSONObject s = WidgetStore.load(c);
        boolean stale = WidgetStore.isStale(s);
        for (int id : ids) mgr.updateAppWidget(id, build(c, s, stale));
    }

    /** Redraw every placed widget of every kind. */
    public static void refreshAll(Context c) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(c);
        for (Class<?> k : ALL) {
            int[] ids = mgr.getAppWidgetIds(new ComponentName(c, k));
            if (ids.length == 0) continue;
            Intent i = new Intent(c, k).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
            c.sendBroadcast(i);
        }
    }

    /** Opens the app on `route` (e.g. "/habits"). */
    static PendingIntent open(Context c, String route, int code) {
        Intent i = new Intent(c, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra(EXTRA_ROUTE, route)
            .setData(android.net.Uri.parse("lifolio://widget" + route + "#" + code));
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static String plural(int n, String one, String many) {
        return n + " " + (n == 1 ? one : many);
    }
}
