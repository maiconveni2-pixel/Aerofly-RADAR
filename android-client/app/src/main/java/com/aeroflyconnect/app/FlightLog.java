package com.aeroflyconnect.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Voos concluídos, guardados no próprio aparelho. */
final class FlightLog {
    private static long decolou;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("voos", Context.MODE_PRIVATE);
    }

    /** Chamado a cada posição: salva o voo quando o avião pousa e quase para. */
    static void tick(Context c, boolean noAr, double velocidade) {
        long agora = System.currentTimeMillis();
        if (noAr) {
            if (decolou == 0) decolou = agora;
            return;
        }
        if (decolou == 0 || velocidade > 40) return;
        long duracao = agora - decolou;
        decolou = 0;
        if (duracao < 60000) return; // saltos e toques curtos não contam
        try {
            JSONObject v = new JSONObject();
            v.put("cs", Api.callsign(c).trim().toUpperCase());
            for (String k : new String[]{"livery", "model", "dep", "arr"})
                v.put(k, Api.field(c, k).trim().toUpperCase());
            v.put("quando", agora);
            v.put("min", duracao / 60000);
            JSONArray antigos = new JSONArray(prefs(c).getString("lista", "[]")), novos = new JSONArray().put(v);
            for (int i = 0; i < antigos.length() && i < 99; i++) novos.put(antigos.get(i));
            prefs(c).edit().putString("lista", novos.toString()).apply();
        } catch (Exception ignored) { }
    }

    static void fill(Context c, LinearLayout root) {
        JSONArray l;
        try { l = new JSONArray(prefs(c).getString("lista", "[]")); } catch (Exception e) { l = new JSONArray(); }
        root.addView(text(c, "Voos registrados", 22, 0xFFEAF2FF));
        root.addView(text(c, l.length() == 0 ? "Nenhum voo ainda. Ele aparece aqui depois do pouso."
                : l.length() + (l.length() == 1 ? " voo concluído" : " voos concluídos"), 13, 0xFF8EA0BD));
        for (int i = 0; i < l.length(); i++) {
            JSONObject v = l.optJSONObject(i);
            if (v == null) continue;
            LinearLayout card = new LinearLayout(c);
            card.setGravity(Gravity.CENTER_VERTICAL);
            int p = Ui.dp(c, 12);
            card.setPadding(p, p, p, p);
            card.setBackground(Ui.shape(c, 0xFF0A1830, 0x551E6F8C, 16));
            String cs = v.optString("cs"), reg = v.optString("livery");
            TextView sigla = text(c, cs.length() > 3 ? cs.substring(0, 3) : cs, 14, 0xFFEAF2FF);
            sigla.setGravity(Gravity.CENTER);
            ImageView logo = new ImageView(c);
            android.widget.FrameLayout quadro = new android.widget.FrameLayout(c);
            quadro.setBackground(Ui.shape(c, 0xFF10233F, 0x551E6F8C, 12));
            quadro.addView(sigla, new android.widget.FrameLayout.LayoutParams(-1, -1));
            quadro.addView(logo, new android.widget.FrameLayout.LayoutParams(-1, -1));
            card.addView(quadro, new LinearLayout.LayoutParams(Ui.dp(c, 54), Ui.dp(c, 54)));
            LinearLayout info = new LinearLayout(c);
            info.setOrientation(LinearLayout.VERTICAL);
            info.setPadding(p, 0, 0, 0);
            info.addView(text(c, cs + (reg.isEmpty() ? "" : "  •  " + reg), 16, 0xFFEAF2FF));
            info.addView(text(c, ou(v.optString("dep")) + " → " + ou(v.optString("arr")), 18, 0xFF22D3C5));
            info.addView(text(c, ou(v.optString("model")) + "  •  " + v.optLong("min") + " min  •  "
                    + new SimpleDateFormat("dd/MM HH:mm", Locale.US).format(new Date(v.optLong("quando"))), 12, 0xFF8EA0BD));
            card.addView(info, new LinearLayout.LayoutParams(0, -2, 1f));
            root.addView(card, Ui.lp(c, 10));
            logo(logo, cs, reg);
        }
    }

    private static void logo(final ImageView view, final String cs, final String reg) {
        final Handler ui = new Handler(Looper.getMainLooper());
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    HttpURLConnection h = (HttpURLConnection) new URL(BuildConfig.SERVER_URL + "/efb/logo?cs="
                            + Uri.encode(cs) + "&reg=" + Uri.encode(reg)).openConnection();
                    h.setConnectTimeout(8000);
                    h.setReadTimeout(8000);
                    if (h.getResponseCode() != 200) return;
                    try (InputStream in = h.getInputStream()) {
                        final Bitmap b = BitmapFactory.decodeStream(in);
                        if (b != null) ui.post(new Runnable() { @Override public void run() {
                            view.setBackgroundColor(0xFFFFFFFF);
                            view.setImageBitmap(b);
                        } });
                    }
                } catch (Exception ignored) { }
            }
        }).start();
    }

    private static String ou(String s) { return s.isEmpty() ? "----" : s; }

    private static TextView text(Context c, String s, int size, int color) {
        TextView t = new TextView(c);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(color);
        return t;
    }
}
