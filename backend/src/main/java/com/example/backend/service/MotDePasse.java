package com.example.backend.service;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

// les mots de passe ne sont jamais enregistres en clair
public final class MotDePasse {
    private MotDePasse() { }

    public static String hacher(String mdp) {
        byte[] sel = new byte[16];
        new SecureRandom().nextBytes(sel);
        Base64.Encoder b64 = Base64.getEncoder();
        return b64.encodeToString(sel) + ":" + b64.encodeToString(deriver(mdp, sel));
    }

    public static boolean verifier(String mdp, String enregistre) {
        String[] parties = enregistre.split(":");
        Base64.Decoder b64 = Base64.getDecoder();
        return MessageDigest.isEqual(b64.decode(parties[1]), deriver(mdp, b64.decode(parties[0])));
    }

    private static byte[] deriver(String mdp, byte[] sel) {
        try {
            PBEKeySpec spec = new PBEKeySpec(mdp.toCharArray(), sel, 100_000, 256);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
