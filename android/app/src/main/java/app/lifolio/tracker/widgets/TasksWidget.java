package app.lifolio.tracker.widgets;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import app.lifolio.tracker.R;
import org.json.JSONArray;
import org.json.JSONObject;

/** Today's plans, unfinished first, with their times. Tap: today in the Planner. */
public class TasksWidget extends BaseWidget {
    @Override
    protected RemoteViews build(Context c, JSONObject s, boolean stale) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_tasks);
        JSONObject t = s.optJSONObject("tasks");
        JSONArray items = t == null || stale ? new JSONArray() : t.optJSONArray("items");
        if (items == null) items = new JSONArray();
        int left = items.length() - (t == null || stale ? 0 : t.optInt("done"));
        v.setTextViewText(R.id.count, items.length() == 0 ? "–" : left == 0 ? "All done" : left + " left");
        v.setTextViewText(R.id.sub, stale ? "Tap to open Lifolio and refresh" : s.optString("dateLabel"));
        WidgetRows.fill(v, items, (row, it) -> {
            boolean d = it.optBoolean("done");
            row.mark = d ? "☑" : "☐";
            row.markColor = d ? color("sage") : CREAM;
            row.name = it.optString("title");
            row.meta = it.optString("time");
            row.dim = d;
        });
        if (items.length() == 0) {
            v.setViewVisibility(R.id.empty, View.VISIBLE);
            v.setTextViewText(R.id.empty, stale ? "" : "Nothing planned. Tap to add a plan.");
        }
        v.setOnClickPendingIntent(R.id.root, open(c, "/planner?view=day", 102));
        return v;
    }
}
