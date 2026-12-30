package app.lifolio.tracker.widgets;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import app.lifolio.tracker.R;
import org.json.JSONArray;
import org.json.JSONObject;

/** Today's habits with a tick or ring and the current streak. Tap: Habits. */
public class HabitsWidget extends BaseWidget {
    @Override
    protected RemoteViews build(Context c, JSONObject s, boolean stale) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_habits);
        JSONObject h = s.optJSONObject("habits");
        JSONArray items = h == null || stale ? new JSONArray() : h.optJSONArray("items");
        if (items == null) items = new JSONArray();
        int done = h == null || stale ? 0 : h.optInt("done"), total = items.length();
        v.setTextViewText(R.id.count, total == 0 ? "–" : done + "/" + total);
        v.setTextViewText(R.id.sub, stale ? "Tap to open Lifolio and refresh" : s.optString("dateLabel"));
        WidgetRows.fill(v, items, (row, it) -> {
            boolean d = it.optBoolean("done");
            int streak = it.optInt("streak");
            row.mark = d ? "✓" : "○";
            row.markColor = d ? color(it.optString("color")) : MUTED;
            row.name = it.optString("name");
            row.meta = streak > 0 ? "\uD83D\uDD25 " + streak : "";
            row.dim = d;
        });
        if (total == 0) {
            v.setViewVisibility(R.id.empty, View.VISIBLE);
            v.setTextViewText(R.id.empty, stale ? "" : "No habits scheduled today. Enjoy the rest.");
        }
        v.setOnClickPendingIntent(R.id.root, open(c, "/habits", 101));
        return v;
    }
}
