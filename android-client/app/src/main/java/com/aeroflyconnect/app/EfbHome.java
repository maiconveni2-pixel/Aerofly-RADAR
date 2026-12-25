package com.aeroflyconnect.app;

import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.widget.Chronometer;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONArray;
import org.json.JSONObject;

/** Parte nova da tela inicial do tablet flutuante: rota, clima real e ferramentas. */
final class EfbHome {
    static View top(final Context c) {
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.addView(text(c, "AEROFLY EFB", 15, 0xFF4DA3FF));
        LinearLayout route = card(c);
        final TextView line = text(c, "", 18, 0xFFEAF8FF);
        line.setGravity(Gravity.CENTER);
        route.addView(line);
        final TextView weather = text(c, "", 11, 0xFF9FB3D1);
        weather.setGravity(Gravity.CENTER);
        route.addView(weather);
        box.addView(route, margin(c));
        final Handler h = new Handler(Looper.getMainLooper());
        final String[] last = { "" };
        final long[] when = { 0 };
        h.post(new Runnable() {
            @Override public void run() {
                String dep = Api.field(c, "dep").trim().toUpperCase();
                final String arr = Api.field(c, "arr").trim().toUpperCase();
                line.setText((dep.isEmpty() ? "----" : dep) + "  - - ✈ - -  " + (arr.isEmpty() ? "----" : arr));
                long now = SystemClock.elapsedRealtime();
                if (arr.length() != 4) weather.setText("Informe o destino para ver o clima");
                else if (!arr.equals(last[0]) || now - when[0] > 600000) {
                    last[0] = arr;
                    when[0] = now;
                    weather.setText("Buscando clima de " + arr + "...");
                    metar(h, arr, weather);
                }
                h.postDelayed(this, 5000);
            }
        });
        return box;
    }

    static View tools(final Context c) {
        LinearLayout row = new LinearLayout(c);
        final LinearLayout timer = card(c);
        final Chronometer time = new Chronometer(c);
        time.setTextColor(0xFFEAF8FF);
        time.setGravity(Gravity.CENTER);
        timer.addView(time);
        timer.addView(label(c, "Cronômetro"));
        final boolean[] running = { false };
        timer.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                running[0] = !running[0];
                if (running[0]) { time.setBase(SystemClock.elapsedRealtime()); time.start(); }
                else time.stop();
            }
        });
        final LinearLayout belt = card(c);
        final TextView state = text(c, "OFF", 14, 0xFF9FB3D1);
        state.setGravity(Gravity.CENTER);
        belt.addView(state);
        belt.addView(label(c, "Cintos"));
        final boolean[] on = { false };
        belt.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                on[0] = !on[0];
                state.setText(on[0] ? "ON" : "OFF");
                state.setTextColor(on[0] ? 0xFFFFB020 : 0xFF9FB3D1);
                try {
                    final ToneGenerator tone = new ToneGenerator(AudioManager.STREAM_MUSIC, 80);
                    tone.startTone(ToneGenerator.TONE_PROP_BEEP2, 500);
                    v.postDelayed(new Runnable() { @Override public void run() { tone.release(); } }, 700);
                } catch (RuntimeException ignored) { }
            }
        });
        LinearLayout charts = card(c);
        TextView open = text(c, "▤", 14, 0xFF4DA3FF);
        open.setGravity(Gravity.CENTER);
        charts.addView(open);
        charts.addView(label(c, "Cartas"));
        charts.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                c.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(BuildConfig.SERVER_URL + "/efb"))
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            }
        });
        for (View item : new View[]{ timer, belt, charts }) {
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, -1, 1f);
            p.leftMargin = p.rightMargin = Ui.dp(c, 5);
            row.addView(item, p);
        }
        return row;
    }

    private static void metar(final Handler h, final String icao, final TextView view) {
        new Thread(new Runnable() {
            @Override public void run() {
                String result = "Sem METAR para " + icao;
                try {
                    HttpURLConnection u = (HttpURLConnection) new URL(
                            "https://aviationweather.gov/api/data/metar?format=json&ids=" + Uri.encode(icao)).openConnection();
                    u.setConnectTimeout(8000);
                    u.setReadTimeout(8000);
                    try (BufferedReader in = new BufferedReader(new InputStreamReader(u.getInputStream(), "UTF-8"))) {
                        JSONObject m = new JSONArray(in.readLine()).getJSONObject(0);
                        result = icao + ": " + m.optString("temp", "-") + " °C, vento "
                                + m.optString("wdir", "-") + "° / " + m.optString("wspd", "-") + " kt";
                    }
                } catch (Exception ignored) { }
                final String done = result;
                h.post(new Runnable() { @Override public void run() { view.setText(done); } });
            }
        }).start();
    }

    private static LinearLayout card(Context c) {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setBackground(Ui.shape(c, 0xFF0B1628, 0x55315F99, 12));
        int p = Ui.dp(c, 8);
        l.setPadding(p, p, p, p);
        return l;
    }

    private static TextView text(Context c, String s, int size, int color) {
        TextView t = new TextView(c);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(color);
        return t;
    }

    private static TextView label(Context c, String s) {
        TextView t = text(c, s, 10, 0xFF9FB3D1);
        t.setGravity(Gravity.CENTER);
        return t;
    }

    static LinearLayout.LayoutParams margin(Context c) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = p.bottomMargin = Ui.dp(c, 8);
        return p;
    }
}
