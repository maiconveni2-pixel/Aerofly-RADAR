package com.aeroflyconnect.app;

import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Sem isto, o app inteiro fecha quando o Android encerra o motor da página para liberar memória. */
class SafeClient extends WebViewClient {
    @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
        if (view.getParent() instanceof ViewGroup) ((ViewGroup) view.getParent()).removeView(view);
        view.destroy();
        return true;
    }
}
