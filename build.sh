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
 java -jar "$ECJ" -1.8 -proc:none -nowarn -bootclasspath "$platform" -d "$out/classes" java/*.java
else
 javac --release 8 -classpath "$platform" -d "$out/classes" java/*.java
fi
"$bt/d8" --min-api 26 --lib "$platform" --output "$out" "$out"/classes/de/sschermer/trashonaut/*.class
(cd "$out" && zip -q game.apk classes.dex)
"$bt/zipalign" -f 4 "$out/game.apk" "$out/aligned.apk"
if [[ "${UNSIGNED_ONLY:-0}" == 1 ]]; then
 cp "$out/aligned.apk" build/Trashonaut-unsigned.apk
 exit 0
fi
: "${KEYSTORE:=$HOME/.android/trashonaut.p12}"
test -r "$KEYSTORE" || { echo "Signaturschlüssel fehlt" >&2; exit 1; }
export KEY_PASS="${KEY_PASS:-$(cat "$KEYSTORE.pass")}"
apk=build/Trashonaut-3.0.0-beta.1.apk
"$bt/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEY_PASS --out "$apk" "$out/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$apk" | tee "$out/cert"
grep -qi ff7a1afe3506e1f261c2abe629edade05439ab9a8f22dccb4ad0034184ba0a37 "$out/cert" || { rm -f "$apk"; exit 1; }
"$bt/zipalign" -c 4 "$apk"
