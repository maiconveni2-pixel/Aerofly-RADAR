package com.aeroflyconnect.app;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.net.HttpURLConnection;
import java.net.URL;

/** Faixa da tela inicial: conexão, rede e ping reais do servidor. */
final class HomeBar {
    static LinearLayout create(Context c) {
        LinearLayout bar = new LinearLayout(c);
        bar.setBackground(Ui.shape(c, 0xF2081626, 0x6622D3C5, 16));
        int p = Ui.dp(c, 10);
        bar.setPadding(p, p, p, p);
        final TextView state = column(c, bar, "Conexão", "...");
        column(c, bar, "Rede", "Aerofly Radar");
        final TextView ping = column(c, bar, "Ping", "...");
        final Handler ui = new Handler(Looper.getMainLooper());
        new Thread(new Runnable() {
            @Override public void run() {
                long ms = -1;
                try {
                    long start = System.currentTimeMillis();
                    HttpURLConnection h = (HttpURLConnection) new URL(BuildConfig.SERVER_URL + "/").openConnection();
                    h.setConnectTimeout(6000);
                    h.setReadTimeout(6000);
                    h.setRequestMethod("HEAD");
                    if (h.getResponseCode() < 500) ms = System.currentTimeMillis() - start;
                    h.disconnect();
                } catch (Exception ignored) { }
                final long result = ms;
                ui.post(new Runnable() {
                    @Override public void run() {
                        state.setText(result < 0 ? "● Offline" : "● Online");
                        state.setTextColor(result < 0 ? Ui.RED : Ui.CYAN);
                        ping.setText(result < 0 ? "-" : result + " ms");
                    }
                });
            }
        }).start();
        return bar;
    }

    private static TextView column(Context c, LinearLayout bar, String name, String value) {
        LinearLayout col = new LinearLayout(c);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER);
        TextView a = new TextView(c);
        a.setText(name);
        a.setTextSize(11);
        a.setTextColor(0xFF9FB3D1);
        a.setGravity(Gravity.CENTER);
        TextView b = new TextView(c);
        b.setText(value);
        b.setTextSize(13);
        b.setTextColor(0xFFEAF8FF);
        b.setGravity(Gravity.CENTER);
        col.addView(a);
        col.addView(b);
        bar.addView(col, new LinearLayout.LayoutParams(0, -2, 1f));
        return b;
    }
}
