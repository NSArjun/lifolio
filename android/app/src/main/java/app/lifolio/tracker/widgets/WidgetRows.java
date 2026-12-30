package app.lifolio.tracker.widgets;

import android.view.View;
import android.widget.RemoteViews;
import app.lifolio.tracker.R;
import org.json.JSONArray;
import org.json.JSONObject;

/** Fills the four fixed list rows of the Habits and Today widgets. */
final class WidgetRows {
    static final int MAX = 4;
    private static final int[] ROW = { R.id.row1, R.id.row2, R.id.row3, R.id.row4 };
    private static final int[] MARK = { R.id.mark1, R.id.mark2, R.id.mark3, R.id.mark4 };
    private static final int[] NAME = { R.id.name1, R.id.name2, R.id.name3, R.id.name4 };
    private static final int[] META = { R.id.meta1, R.id.meta2, R.id.meta3, R.id.meta4 };

    static final class Row { String mark = "", name = "", meta = ""; int markColor = BaseWidget.CREAM; boolean dim; }
    interface Binder { void bind(Row row, JSONObject item); }

    static void fill(RemoteViews v, JSONArray items, Binder b) {
        int n = items.length();
        for (int i = 0; i < MAX; i++) {
            if (i >= n) { v.setViewVisibility(ROW[i], View.GONE); continue; }
            Row r = new Row();
            JSONObject it = items.optJSONObject(i);
            if (it != null) b.bind(r, it);
            // The last row says how many more there are instead of hiding them silently.
            if (i == MAX - 1 && n > MAX) { r.mark = "+"; r.markColor = BaseWidget.MUTED; r.name = (n - MAX + 1) + " more"; r.meta = ""; r.dim = true; }
            v.setViewVisibility(ROW[i], View.VISIBLE);
            v.setTextViewText(MARK[i], r.mark);
            v.setTextColor(MARK[i], r.markColor);
            v.setTextViewText(NAME[i], r.name);
            v.setTextColor(NAME[i], r.dim ? BaseWidget.MUTED : BaseWidget.CREAM);
            v.setTextViewText(META[i], r.meta);
        }
    }
}
