#!/bin/bash
# Hands a key attempt to the Lab API, which checks it. The answer is not stored here.
if [ "$#" -gt 0 ]; then
  text="$*"
else
  text="$(cat)"
fi
printf '\n__EDUCLOUD_UNLOCK__ %s\n' "$(printf '%s' "$text" | head -c 8192 | base64 -w0)"
