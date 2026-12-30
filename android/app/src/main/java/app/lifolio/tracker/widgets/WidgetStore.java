package app.lifolio.tracker.widgets;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** The latest snapshot from the web app, plus a page a widget tap asked to open. */
public final class WidgetStore {
    private static final String PREFS = "lifolio_widgets";
    private WidgetStore() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static void save(Context c, String json) {
        prefs(c).edit().putString("snapshot", json).apply();
    }

    /** Never null: an empty object when nothing has been synced yet. */
    public static JSONObject load(Context c) {
        try {
            return new JSONObject(prefs(c).getString("snapshot", "{}"));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    /** True when the snapshot is from an earlier day than the phone's today. */
    public static boolean isStale(JSONObject s) {
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        return !today.equals(s.optString("date", ""));
    }

    public static void setPendingRoute(Context c, String route) {
        prefs(c).edit().putString("route", route).apply();
    }

    public static String takePendingRoute(Context c) {
        String r = prefs(c).getString("route", null);
        prefs(c).edit().remove("route").apply();
        return r;
    }
}
