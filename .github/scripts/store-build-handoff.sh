#!/usr/bin/env bash
# Passes a submitted store binary from deploy.yml's `deploy` job to `register`
# without exposing it: run artifacts of this public repository can be
# downloaded by anyone signed in to GitHub. The binary is encrypted with a
# fresh AES-256 key, and that key with the RSA public key in
# .github/keys/store-build-handoff.pem; only the `ota` environment holds the
# private key (STORE_BUILD_HANDOFF_KEY).
#
#   store-build-handoff.sh seal <binary> <out dir>
#   store-build-handoff.sh open <sealed dir> <out dir>    (prints the binary's path)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
public_key="$here/../keys/store-build-handoff.pem"
oaep=(-pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256)

case "${1:-}" in
  seal)
    binary="$2" out="$3"
    mkdir -p "$out"
    HANDOFF_KEY=$(openssl rand -hex 32)
    export HANDOFF_KEY
    openssl enc -aes-256-cbc -pbkdf2 -iter 100000 -salt -pass env:HANDOFF_KEY -in "$binary" -out "$out/binary.enc"
    printf '%s' "$HANDOFF_KEY" | openssl pkeyutl -encrypt -pubin -inkey "$public_key" "${oaep[@]}" -out "$out/key.enc"
    unset HANDOFF_KEY
    basename "$binary" > "$out/name"
    shasum -a 256 "$binary" | cut -d' ' -f1 > "$out/sha256"
    ;;
  open)
    sealed="$2" out="$3"
    : "${STORE_BUILD_HANDOFF_KEY:?}"
    mkdir -p "$out"
    name=$(basename "$(cat "$sealed/name")")
    HANDOFF_KEY=$(openssl pkeyutl -decrypt -inkey <(printf '%s\n' "$STORE_BUILD_HANDOFF_KEY") "${oaep[@]}" -in "$sealed/key.enc")
    export HANDOFF_KEY
    openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 -pass env:HANDOFF_KEY -in "$sealed/binary.enc" -out "$out/$name"
    unset HANDOFF_KEY
    if [ "$(shasum -a 256 "$out/$name" | cut -d' ' -f1)" != "$(cat "$sealed/sha256")" ]; then
      echo "The store binary does not match the checksum sealed with it." >&2
      exit 1
    fi
    echo "$out/$name"
    ;;
  *)
    echo "usage: $0 seal <binary> <out dir> | open <sealed dir> <out dir>" >&2
    exit 2
    ;;
esac
