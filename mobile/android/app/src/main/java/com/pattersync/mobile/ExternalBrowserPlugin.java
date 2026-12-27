package com.pattersync.mobile;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ExternalBrowser")
public class ExternalBrowserPlugin extends Plugin {

    private static final String CHROME_PACKAGE = "com.android.chrome";

    @PluginMethod
    public void open(PluginCall call) {
        String urlString = call.getString("url");
        if (urlString == null || urlString.trim().isEmpty()) {
            call.reject("Must provide a URL to open");
            return;
        }

        Uri uri = Uri.parse(urlString.trim());
        String scheme = uri.getScheme();
        if (scheme == null || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))) {
            call.reject("Only http and https URLs are supported");
            return;
        }

        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        intent.addCategory(Intent.CATEGORY_BROWSABLE);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        PackageManager packageManager = getContext().getPackageManager();
        Intent chromeIntent = new Intent(intent).setPackage(CHROME_PACKAGE);
        if (packageManager.resolveActivity(chromeIntent, PackageManager.MATCH_DEFAULT_ONLY) != null) {
            intent = chromeIntent;
        }

        try {
            getContext().startActivity(intent);
            call.resolve();
        } catch (ActivityNotFoundException ex) {
            call.reject("No external browser available to open URL", ex);
        }
    }
}
