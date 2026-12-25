package com.aeroflyconnect.app;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import org.json.JSONArray;
import org.json.JSONObject;

/** Foto do avião pela matrícula (Planespotters.net) e clima real do destino (METAR). */
final class FlightCard {
    static void add(Context c, LinearLayout parent, final EditText reg, final EditText arr) {
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setBackground(Ui.shape(c, 0xF2061222, 0x6622D3C5, 18));
        int p = Ui.dp(c, 12);
        box.setPadding(p, p, p, p);
        final ImageView photo = new ImageView(c);
        photo.setAdjustViewBounds(true);
        final TextView credit = label(c, 11);
        final TextView weather = label(c, 14);
        box.addView(photo, new LinearLayout.LayoutParams(-1, -2));
        box.addView(credit);
        box.addView(weather);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = p;
        parent.addView(box, lp);

        final Handler ui = new Handler(Looper.getMainLooper());
        final Runnable load = new Runnable() {
            @Override public void run() {
                final String r = reg.getText().toString().trim().toUpperCase();
                final String a = arr.getText().toString().trim().toUpperCase();
                photo.setImageDrawable(null);
                credit.setOnClickListener(null);
                credit.setText(r.length() < 4 ? "Digite a matrícula para ver a aeronave" : "Buscando foto...");
                weather.setText(a.length() == 4 ? "Buscando clima de " + a + "..." : "Informe o destino para ver o clima");
                if (r.length() >= 4) new Thread(new Runnable() {
                    @Override public void run() { photo(ui, reg, r, photo, credit); }
                }).start();
                if (a.length() == 4) new Thread(new Runnable() {
                    @Override public void run() { weather(ui, arr, a, weather); }
                }).start();
            }
        };
        TextWatcher w = new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int x, int y, int z) { }
            @Override public void onTextChanged(CharSequence s, int x, int y, int z) { }
            @Override public void afterTextChanged(Editable e) {
                ui.removeCallbacks(load);
                ui.postDelayed(load, 900);
            }
        };
        reg.addTextChangedListener(w);
        arr.addTextChangedListener(w);
        ui.post(load);
    }

    private static TextView label(Context c, int size) {
        TextView t = new TextView(c);
        t.setTextColor(0xFFEAF8FF);
        t.setTextSize(size);
        t.setPadding(0, Ui.dp(c, 4), 0, 0);
        return t;
    }

    private static byte[] get(String url) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(8000);
        h.setReadTimeout(8000);
        h.setRequestProperty("User-Agent", "AeroflyRadar/1.0 (+https://github.com/maiconveni2-pixel/Aerofly-RADAR)");
        try (InputStream in = h.getInputStream()) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toByteArray();
        } finally {
            h.disconnect();
        }
    }

    private static void photo(Handler ui, final EditText reg, final String r, final ImageView view, final TextView credit) {
        Bitmap bmp = null;
        String text = "Sem foto para " + r, link = null;
        try {
            JSONArray all = new JSONObject(new String(get("https://api.planespotters.net/pub/photos/reg/"
                    + URLEncoder.encode(r, "UTF-8")), "UTF-8")).getJSONArray("photos");
            if (all.length() > 0) {
                JSONObject f = all.getJSONObject(0);
                byte[] img = get(f.getJSONObject("thumbnail_large").getString("src"));
                bmp = BitmapFactory.decodeByteArray(img, 0, img.length);
                text = "© " + f.optString("photographer") + " / Planespotters.net";
                link = f.optString("link");
            }
        } catch (Exception e) {
            text = "Não foi possível buscar a foto";
        }
        final Bitmap b = bmp;
        final String t = text, l = link;
        ui.post(new Runnable() {
            @Override public void run() {
                if (!reg.getText().toString().trim().equalsIgnoreCase(r)) return;
                view.setImageBitmap(b);
                credit.setText(t);
                if (l != null) credit.setOnClickListener(v ->
                        v.getContext().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(l))));
            }
        });
    }

    private static void weather(Handler ui, final EditText arr, final String a, final TextView view) {
        String text = "Sem METAR para " + a;
        try {
            JSONObject m = new JSONArray(new String(get("https://aviationweather.gov/api/data/metar?format=json&ids="
                    + URLEncoder.encode(a, "UTF-8")), "UTF-8")).getJSONObject(0);
            text = "Clima real em " + a
                    + "\nTemperatura: " + m.optString("temp", "-") + " °C"
                    + "\nVento: " + m.optString("wdir", "-") + "° / " + m.optString("wspd", "-") + " kt"
                    + "\n" + m.optString("rawOb");
        } catch (Exception ignored) { }
        final String t = text;
        ui.post(new Runnable() {
            @Override public void run() {
                if (arr.getText().toString().trim().equalsIgnoreCase(a)) view.setText(t);
            }
        });
    }
}
