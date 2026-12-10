package com.factory.passportkit;

import android.content.Context;

/** Only the explicitly isolated offline debug package can capture its screen. */
final class StoreQaCapture {
    private StoreQaCapture() {}
    static boolean allowed(Context context) {
        return BuildConfig.DEBUG && BuildConfig.STORE_QA
            && "com.factory.passportkit.storeqa".equals(context.getPackageName());
    }
}
