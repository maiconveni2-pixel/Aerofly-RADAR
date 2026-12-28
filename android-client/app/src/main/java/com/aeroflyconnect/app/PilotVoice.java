package com.aeroflyconnect.app;

import android.content.Context;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.io.File;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Voz do piloto: fala o que você pede ou escreve à torre, no idioma do app. */
final class PilotVoice {
    private static TextToSpeech tts;
    private static boolean pronta;
    private static String pendente;
    private static Locale idioma;
    private static AtcVoice radio;   // mesmo chiado e estalo de rádio da torre
    private static File pasta;
    private static int numero;

    static synchronized void say(Context c, String texto, boolean fraseDoApp) {
        if (!Api.voiceOn(c) || texto == null || texto.trim().isEmpty()) return;
        String l = Api.uiLang(c);
        // as frases prontas existem em português e inglês; o que você digita é lido no idioma do app
        if (l.startsWith("pt")) idioma = new Locale("pt", "BR");
        else if (!fraseDoApp && l.startsWith("es")) idioma = new Locale("es", "ES");
        else if (!fraseDoApp && l.startsWith("de")) idioma = Locale.GERMANY;
        else idioma = Locale.US;
        pendente = soletrar(texto);
        pasta = c.getCacheDir();
        if (radio == null) {
            radio = new AtcVoice(c.getApplicationContext(), l.startsWith("pt") ? "pt" : "en");
            radio.piloto = true;
        }
        // segura a torre enquanto o áudio do piloto é preparado
        AtcVoice.pilotoAte = System.currentTimeMillis() + 4000;
        if (tts == null) {
            tts = new TextToSpeech(c.getApplicationContext(), new TextToSpeech.OnInitListener() {
                @Override public void onInit(int status) {
                    synchronized (PilotVoice.class) {
                        pronta = status == TextToSpeech.SUCCESS;
                        if (pronta) {
                            tts.setOnUtteranceProgressListener(ouvinte());
                            falar();
                        } else tts = null;
                    }
                }
            });
        } else if (pronta) falar();
    }

    /** Deixa o motor de voz pronto, para não atrasar a primeira fala. */
    static synchronized void preparar(Context c) {
        if (tts != null || !Api.voiceOn(c)) return;
        pasta = c.getCacheDir();
        tts = new TextToSpeech(c.getApplicationContext(), new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                synchronized (PilotVoice.class) {
                    pronta = status == TextToSpeech.SUCCESS;
                    if (pronta) { tts.setOnUtteranceProgressListener(ouvinte()); falar(); } else tts = null;
                }
            }
        });
    }

    private static void falar() {
        if (pendente == null) return;
        tts.setLanguage(idioma);
        tts.setPitch(0.85f); // um tom abaixo, para não parecer a torre
        tts.setSpeechRate(1.05f);
        String id = "piloto" + (numero++ % 4);
        tts.synthesizeToFile(pendente, new android.os.Bundle(), new File(pasta, id + ".wav"), id);
        pendente = null;
    }

    /** Quando o áudio fica pronto, toca com o efeito de rádio. */
    private static UtteranceProgressListener ouvinte() {
        return new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onError(String id) { }
            @Override public void onDone(String id) {
                try {
                    File f = new File(pasta, id + ".wav");
                    int[] taxa = new int[1];
                    short[] som = AtcVoice.readWav(f, taxa);
                    f.delete();
                    if (som != null && som.length > 0) radio.playPcm(som, taxa[0], null);
                } catch (Exception ignored) { }
            }
        };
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
