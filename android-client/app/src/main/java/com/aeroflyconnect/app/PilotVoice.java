package com.aeroflyconnect.app;

import android.content.Context;
import android.speech.tts.TextToSpeech;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Voz do piloto: fala o que você pede ou escreve à torre, no idioma do app. */
final class PilotVoice {
    private static TextToSpeech tts;
    private static boolean pronta;
    private static String pendente;
    private static Locale idioma;

    static synchronized void say(Context c, String texto, boolean fraseDoApp) {
        if (!Api.voiceOn(c) || texto == null || texto.trim().isEmpty()) return;
        String l = Api.uiLang(c);
        // as frases prontas existem em português e inglês; o que você digita é lido no idioma do app
        if (l.startsWith("pt")) idioma = new Locale("pt", "BR");
        else if (!fraseDoApp && l.startsWith("es")) idioma = new Locale("es", "ES");
        else if (!fraseDoApp && l.startsWith("de")) idioma = Locale.GERMANY;
        else idioma = Locale.US;
        pendente = soletrar(texto);
        if (tts == null) {
            tts = new TextToSpeech(c.getApplicationContext(), new TextToSpeech.OnInitListener() {
                @Override public void onInit(int status) {
                    synchronized (PilotVoice.class) {
                        pronta = status == TextToSpeech.SUCCESS;
                        if (pronta) falar(); else tts = null;
                    }
                }
            });
        } else if (pronta) falar();
    }

    private static void falar() {
        if (pendente == null) return;
        tts.setLanguage(idioma);
        tts.setPitch(0.85f); // um tom abaixo, para não parecer a torre
        tts.setSpeechRate(1.05f);
        tts.speak(pendente, TextToSpeech.QUEUE_ADD, null, "piloto");
        pendente = null;
    }

    /** "AZU2866" vira "A Z U 2 8 6 6", como no rádio. */
    private static String soletrar(String s) {
        Matcher m = Pattern.compile("\\b[A-Z]{2,3}[0-9]{1,4}[A-Z]?\\b").matcher(s);
        StringBuffer out = new StringBuffer();
        while (m.find()) m.appendReplacement(out, m.group().replaceAll(".", "$0 ").trim());
        m.appendTail(out);
        return out.toString();
    }
}
