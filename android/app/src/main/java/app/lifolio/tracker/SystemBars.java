package app.lifolio.tracker;

import android.app.Activity;
import android.os.Build;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

/** Colours the status bar like the app's top bar and the gesture area like its tab bar. */
public final class SystemBars {
    private SystemBars() {}

    public static void apply(Activity activity, boolean dark) {
        Window w = activity.getWindow();
        w.setStatusBarColor(dark ? 0xFF161514 : 0xFFFBF5E6);
        // The tab bar's lower edge, after its sheen.
        w.setNavigationBarColor(dark ? 0xFF2E2D2B : 0xFF252525);
        if (Build.VERSION.SDK_INT >= 28) w.setNavigationBarDividerColor(0x00000000);
        if (Build.VERSION.SDK_INT >= 29) w.setNavigationBarContrastEnforced(false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
        c.setAppearanceLightStatusBars(!dark);
        c.setAppearanceLightNavigationBars(false);
    }
}
