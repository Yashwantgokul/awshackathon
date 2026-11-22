#!/bin/bash
# Runs one student command. Reads "cwd NUL marker NUL command" from stdin, so
# nothing the student typed passes through the host's argument quoting.
IFS= read -r -d '' lab_cwd
IFS= read -r -d '' lab_marker
lab_command="$(cat)"
exec </dev/null
readonly lab_marker

help() { cat /usr/local/share/lab-help.txt; }

# Reports the exit status, current folder and file list back to the Lab API.
lab_report() {
  local status=$?
  trap - EXIT
  # Stop anything the command left running, so it cannot use up the process limit.
  trap '' TERM
  kill -TERM 0 2>/dev/null
  printf '\n%s\t%s\t%s\0' "$lab_marker" "$status" "$PWD"
  find /home/student -printf '%y\t%p\0' 2>/dev/null | head -z -n 2000
  kill -KILL 0
}
trap lab_report EXIT
trap 'exit 124' TERM

cd -- "$lab_cwd" 2>/dev/null || cd /home/student || exit 1
eval "$lab_command"
