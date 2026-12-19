Build the Android APK with GitHub Actions

1) Create a new repo on GitHub and upload ALL files of this folder (including the hidden .github folder).
2) Open the repo > Actions tab > "Build Android APK" > Run workflow (it also runs on every push to main).
3) After ~5-8 minutes open the finished run > Artifacts > chemistry-app-apk > download, unzip, install app-debug.apk on the phone
   (allow "install unknown apps" when asked).
To change the app after that: edit files inside the www folder and push.
