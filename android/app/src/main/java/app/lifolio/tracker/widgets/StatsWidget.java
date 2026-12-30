package app.lifolio.tracker.widgets;

import android.content.Context;
import android.widget.RemoteViews;
import app.lifolio.tracker.R;
import org.json.JSONArray;
import org.json.JSONObject;

/** A short version of the analytics: 30-day completion, the last 7 days and today. Tap: Habits. */
public class StatsWidget extends BaseWidget {
    private static final String BLOCKS = "▁▂▃▄▅▆▇█";

    @Override
    protected RemoteViews build(Context c, JSONObject s, boolean stale) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_stats);
        JSONObject st = s.optJSONObject("stats");
        if (st == null) st = new JSONObject();
        double rate = st.optDouble("rate30", Double.NaN);
        v.setTextViewText(R.id.rate, Double.isNaN(rate) ? "–" : Math.round(rate * 100) + "%");
        v.setTextViewText(R.id.count, plural(st.optInt("perfect30"), "perfect day", "perfect days"));
        v.setTextViewText(R.id.sub, stale ? "Tap to open Lifolio and refresh" : s.optString("dateLabel"));

        StringBuilder spark = new StringBuilder();
        JSONArray week = st.optJSONArray("week");
        for (int i = 0; week != null && i < week.length(); i++) {
            if (week.isNull(i)) spark.append('·');
            else spark.append(BLOCKS.charAt((int) Math.round(week.optDouble(i) * (BLOCKS.length() - 1))));
        }
        v.setTextViewText(R.id.spark, spark.length() == 0 ? "·······" : spark.toString());

        int pct = stale ? 0 : (int) Math.round(st.optDouble("dayPct", 0) * 100);
        v.setTextViewText(R.id.dayLabel, stale ? "Today" : "Today · " + pct + "% done");
        v.setProgressBar(R.id.dayBar, 100, pct, false);
        int streak = st.optInt("bestStreak");
        String habit = st.optString("bestHabit");
        v.setTextViewText(R.id.foot, streak > 0 ? "\uD83D\uDD25 " + plural(streak, "day", "days") + " · " + habit : "Start a streak today");
        v.setOnClickPendingIntent(R.id.root, open(c, "/habits", 103));
        return v;
    }
}
