#!/bin/bash
# Starts the student's desktop. Safe to run again: it only restarts what stopped.
set -u

RUN=/tmp/desktop
SOCKET="$RUN/rfb.sock"
export HOME=/home/student USER=student LOGNAME=student SHELL=/bin/bash LANG=C.UTF-8 DISPLAY=:1
export XDG_RUNTIME_DIR="$RUN/runtime" XDG_CONFIG_HOME="$RUN/config" XDG_CACHE_HOME="$RUN/cache" XDG_DATA_HOME="$RUN/data"
export XDG_CURRENT_DESKTOP=XFCE XDG_SESSION_TYPE=x11 NO_AT_BRIDGE=1 GTK_A11Y=none
export ICEAUTHORITY="$XDG_RUNTIME_DIR/ICEauthority"

CHANNELS="$XDG_CONFIG_HOME/xfce4/xfconf/xfce-perchannel-xml"
PANEL="$XDG_CONFIG_HOME/xfce4/panel"
mkdir -p "$XDG_RUNTIME_DIR" "$CHANNELS" "$PANEL" "$XDG_CACHE_HOME" "$XDG_DATA_HOME" "$HOME/Desktop" /tmp/.X11-unix
chmod 700 "$RUN" "$XDG_RUNTIME_DIR"
chmod 1777 /tmp/.X11-unix

if [ ! -e "$XDG_CONFIG_HOME/.educloud-ready" ]; then
  cp /etc/xdg/educloud/*.xml "$CHANNELS/"
  for entry in 2:thunar 3:xfce4-terminal 4:org.xfce.mousepad; do
    mkdir -p "$PANEL/launcher-${entry%%:*}"
    cp "/usr/share/applications/${entry#*:}.desktop" "$PANEL/launcher-${entry%%:*}/"
  done
  cat > "$XDG_CONFIG_HOME/user-dirs.dirs" <<'DIRS'
XDG_DESKTOP_DIR="$HOME/Desktop"
XDG_DOCUMENTS_DIR="$HOME/Documents"
XDG_DOWNLOAD_DIR="$HOME/Downloads"
XDG_PICTURES_DIR="$HOME/Pictures"
DIRS
  : > "$XDG_CONFIG_HOME/.educloud-ready"
fi

if ! pgrep -x Xvnc >/dev/null; then
  rm -f "$SOCKET" /tmp/.X1-lock /tmp/.X11-unix/X1
  setsid Xvnc :1 -rfbport=-1 -rfbunixpath="$SOCKET" -rfbunixmode=0600 -SecurityTypes=None \
    -geometry 1280x800 -depth 24 -nolisten tcp -AlwaysShared=1 -FrameRate=24 \
    </dev/null >"$RUN/xvnc.log" 2>&1 &
fi
for _ in $(seq 1 100); do
  [ -S "$SOCKET" ] && [ -S /tmp/.X11-unix/X1 ] && break
  sleep 0.1
done
[ -S "$SOCKET" ] || { echo 'display did not start' >&2; tail -n 5 "$RUN/xvnc.log" >&2; exit 1; }

if ! pgrep -x xfce4-session >/dev/null; then
  setsid dbus-run-session -- xfce4-session </dev/null >"$RUN/session.log" 2>&1 &
fi
for _ in $(seq 1 300); do
  pgrep -x xfce4-panel >/dev/null && pgrep -x xfdesktop >/dev/null && exit 0
  sleep 0.1
done
echo 'desktop did not start' >&2
tail -n 5 "$RUN/session.log" >&2
exit 1
