package com.aeroflyconnect.app;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.SweepGradient;
import android.view.View;

/** Painel do topo: radar animado com o nome do app (desenho próprio). */
final class RadarHero extends View {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path clip = new Path(), plane = new Path();
    private final float d;

    RadarHero(Context c) {
        super(c);
        d = getResources().getDisplayMetrics().density;
        float[] pts = {0, -10, 2, -3, 10, 2, 10, 4, 2, 2, 1.5f, 7, 4, 9, 4, 10.5f, 0, 9.5f,
                -4, 10.5f, -4, 9, -1.5f, 7, -2, 2, -10, 4, -10, 2, -2, -3};
        plane.moveTo(pts[0], pts[1]);
        for (int i = 2; i < pts.length; i += 2) plane.lineTo(pts[i], pts[i + 1]);
        plane.close();
    }

    @Override protected void onWindowVisibilityChanged(int v) {
        super.onWindowVisibilityChanged(v);
        if (v == VISIBLE) invalidate();
    }

    @Override protected void onMeasure(int w, int h) {
        setMeasuredDimension(MeasureSpec.getSize(w), (int) (190 * d));
    }

    @Override protected void onDraw(Canvas c) {
        float w = getWidth(), h = getHeight(), cx = w - 70 * d, cy = h / 2;
        clip.reset();
        clip.addRoundRect(new RectF(0, 0, w, h), 24 * d, 24 * d, Path.Direction.CW);
        c.save();
        c.clipPath(clip);
        p.setStyle(Paint.Style.FILL);
        p.setShader(new LinearGradient(0, 0, w, h, 0xFF0E2A4A, 0xFF061022, Shader.TileMode.CLAMP));
        c.drawRect(0, 0, w, h, p);
        float angle = (System.currentTimeMillis() % 6000) * 0.06f;
        c.save();
        c.rotate(angle, cx, cy);
        p.setShader(new SweepGradient(cx, cy, new int[]{0x0022D3C5, 0x0022D3C5, 0x6622D3C5},
                new float[]{0f, 0.75f, 1f}));
        c.drawCircle(cx, cy, 120 * d, p);
        c.restore();
        p.setShader(null);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(d);
        p.setColor(0x3322D3C5);
        for (int r = 30; r <= 120; r += 30) c.drawCircle(cx, cy, r * d, p);
        c.drawLine(cx - 120 * d, cy, cx + 120 * d, cy, p);
        c.drawLine(cx, 0, cx, h, p);
        p.setStyle(Paint.Style.FILL);
        p.setColor(0xFFEAF8FF);
        c.save();
        c.translate(cx + 18 * d, cy - 22 * d);
        c.rotate(52);
        c.scale(1.5f * d, 1.5f * d);
        c.drawPath(plane, p);
        c.restore();
        p.setFakeBoldText(true);
        p.setTextSize(31 * d);
        c.drawText("AEROFLY", 22 * d, cy - 4 * d, p);
        p.setColor(0xFF22D3C5);
        c.drawText("RADAR", 22 * d, cy + 30 * d, p);
        p.setFakeBoldText(false);
        p.setColor(0xFF9FB3D1);
        p.setTextSize(12 * d);
        c.drawText("Multiplayer e ATC ao vivo", 22 * d, cy + 54 * d, p);
        c.restore();
        if (getWindowVisibility() == VISIBLE && isShown()) postInvalidateDelayed(80);
    }
}
