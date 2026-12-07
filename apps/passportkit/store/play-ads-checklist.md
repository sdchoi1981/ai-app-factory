# PassportKit — ad-supported Google Play release checklist

This is preparation, not a completed declaration or a deployed website.

- [ ] PR #41 integrated banner CI and required merge gate pass; confirm the exact signed artifact and 16 KB compatibility.
- [x] Owner-reported test banner visible on physical device (2026-12-06 KST; PR #41).
- [ ] Verify consent, privacy options, offline usage and no ad on photo editing/capture/export on a physical device; never click live ads in testing.
- [x] Confirm operator (AI App Factory) and privacy/support email (sdchoi1981@gmail.com).
- [ ] Confirm effective date; review the bilingual monetized policy and publish to public HTTPS.
- [ ] Confirm exact SDK versions and final manifest. Google disclosure currently describes 25.5.0; PR #41 uses 25.4.0. Confirm version-specific behavior; consider upgrading only after separate build verification.
- [ ] Play Data safety draft: assess approximate location (IP), app interactions, diagnostics, device/other IDs and SDK collection/sharing; assess encryption, processing purposes, deletion and optionality against actual build. Do not use the old no-data declaration.
- [ ] Play App content: contains ads = Yes for monetized release; verify target audience, content rating and permissions. Do not infer AD_ID usage from presence of ads; verify final merged manifest and SDK configuration.
- [ ] AdMob Privacy & messaging: configure applicable consent messages and review privacy options. Use test IDs for development.
- [ ] Confirm an owner-controlled developer website with /app-ads.txt at origin root. Existing project Pages path /ai-app-factory/ is not the origin root. Options: dedicated GitHub user Pages or Firebase Hosting (owner authorization/account setup required). Do not publish until website ownership and hosting path are confirmed. Compare seller line to AdMob console.
- [ ] Play Console: add developer website, privacy policy, store support email, actual screenshots, icon and feature graphic.
- [ ] Signing: use protected signing-passportkit environment, FACTORY_ENABLE_AAB_SIGNING=true, ANDROID_STORE_PASSWORD (not ANDROID_KEYSTORE_PASSWORD), ANDROID_KEYSTORE_BASE64, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD. Use PassportKit ads option after merge. Confirm public artifact visibility approval; no secrets in chat.
- [ ] Upload signed bundle to internal testing, verify on real device, complete any account-specific closed test requirement, request production access and separate production release approval.
- [ ] Link store listing in AdMob and verify seller file and app readiness.

Official references:
- https://developers.google.com/admob/android/privacy/play-data-disclosure
- https://developers.google.com/admob/android/privacy
- https://support.google.com/admob/answer/9363762
- https://support.google.com/googleplay/android-developer/answer/10787469
- https://support.google.com/googleplay/android-developer/answer/10144311
