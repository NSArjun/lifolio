package app.lifolio.tracker.widgets;

import android.content.Context;
import android.widget.RemoteViews;
import app.lifolio.tracker.R;
import org.json.JSONObject;

/** Quote of the day and a nudge to write today's journal page. Tap: Journal. */
public class QuoteWidget extends BaseWidget {
    @Override
    protected RemoteViews build(Context c, JSONObject s, boolean stale) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_quote);
        JSONObject q = s.optJSONObject("quote");
        JSONObject j = s.optJSONObject("journal");
        String text = q == null ? "Small steps, every day." : q.optString("text", "Small steps, every day.");
        String author = q == null ? "" : q.optString("author");
        v.setTextViewText(R.id.sub, stale ? "Lifolio" : "Quote of the day");
        v.setTextViewText(R.id.quote, "“" + text + "”");
        v.setTextViewText(R.id.author, author.isEmpty() ? "" : "— " + author);
        boolean written = !stale && j != null && j.optBoolean("written");
        v.setTextViewText(R.id.write, written ? "✓ Today's page is written" : "✎ Write today's page");
        v.setInt(R.id.write, "setBackgroundResource", written ? R.drawable.widget_pill_dark : R.drawable.widget_pill);
        v.setTextColor(R.id.write, written ? CREAM : android.graphics.Color.parseColor("#1A1A1A"));
        v.setOnClickPendingIntent(R.id.root, open(c, "/journal", 104));
        return v;
    }
}
