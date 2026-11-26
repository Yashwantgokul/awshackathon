# The student's Linux computer with a full XFCE desktop.
FROM debian:bookworm-slim AS novnc
RUN apt-get update \
  && cd /tmp \
  && apt-get download novnc \
  && dpkg-deb -x novnc_*.deb /novnc-out

FROM educloud-lab:1
USER root
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    dbus-x11 elementary-xfce-icon-theme fonts-dejavu-core greybird-gtk-theme \
    libgtk-3-bin mousepad ristretto socat thunar tigervnc-standalone-server \
    x11-xserver-utils xfce4-panel xfce4-session xfce4-settings xfce4-taskmanager \
    xfce4-terminal xfdesktop4 xfwm4 \
  && rm -rf /var/lib/apt/lists/* \
  && rm -f /etc/xdg/autostart/*.desktop /usr/share/applications/xfce4-session-logout.desktop

COPY --from=novnc /novnc-out/usr/share/novnc /usr/share/novnc
COPY start-desktop.sh /usr/local/bin/start-desktop
COPY xfce/ /etc/xdg/educloud/

# Git on Windows may check these out with CRLF, which bash and xfconf cannot read.
RUN sed -i 's/\r$//' /usr/local/bin/start-desktop /etc/xdg/educloud/*.xml \
  && chmod 755 /usr/local/bin/start-desktop

USER 1000:1000
WORKDIR /home/student
CMD ["sleep", "2700"]
