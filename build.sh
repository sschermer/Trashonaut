#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME}"
bt="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
mkdir -p "$out/classes" build
"$bt/aapt2" compile --dir res -o "$out/resources.zip"
"$bt/aapt2" link -I "$platform" --manifest AndroidManifest.xml -A assets -o "$out/game.apk" "$out/resources.zip"
if [[ -n "${ECJ:-}" ]]; then
 java -jar "$ECJ" -1.8 -proc:none -nowarn -bootclasspath "$platform" -d "$out/classes" java/Game.java
else
 javac -source 8 -target 8 -bootclasspath "$platform" -d "$out/classes" java/Game.java
fi
"$bt/d8" --min-api 26 --lib "$platform" --output "$out" "$out"/classes/de/sschermer/trashonaut/*.class
(cd "$out" && zip -q game.apk classes.dex)
"$bt/zipalign" -f 4 "$out/game.apk" "$out/aligned.apk"
if [[ "${UNSIGNED_ONLY:-0}" == 1 ]]; then
 cp "$out/aligned.apk" build/Trashonaut-unsigned.apk
 exit 0
fi
: "${KEYSTORE:=$HOME/.android/trashonaut.p12}"
if [[ ! -e "$KEYSTORE" ]]; then
 umask 077
 mkdir -p "$(dirname "$KEYSTORE")"
 export KEY_PASS="${KEY_PASS:-$(openssl rand -hex 24)}"
 printf '%s' "$KEY_PASS" > "$KEYSTORE.pass"
 keytool -genkeypair -keystore "$KEYSTORE" -alias trashonaut -storepass:env KEY_PASS -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Trashonaut Android"
fi
export KEY_PASS="${KEY_PASS:-$(cat "$KEYSTORE.pass")}"
apk=build/Trashonaut-2.0.0.apk
"$bt/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEY_PASS --out "$apk" "$out/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$apk"
"$bt/zipalign" -c 4 "$apk"
