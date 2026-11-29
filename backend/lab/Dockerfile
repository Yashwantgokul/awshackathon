# One student's Linux computer: Ubuntu with everyday developer tools and an XFCE desktop.
# Students are an ordinary user (no sudo). Each Fargate task is its own micro-VM.
FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl gnupg \
 && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
 && apt-get install -y --no-install-recommends \
    nodejs build-essential python3 python3-pip python3-venv git wget nano vim less tree htop jq \
    zip unzip net-tools iputils-ping dnsutils openssh-client sqlite3 procps file lsof tmux \
    dbus-x11 elementary-xfce-icon-theme fonts-dejavu-core greybird-gtk-theme libgtk-3-bin \
    mousepad ristretto thunar tigervnc-standalone-server x11-xserver-utils xfce4-panel \
    xfce4-session xfce4-settings xfce4-taskmanager xfce4-terminal xfdesktop4 xfwm4 \
 && rm -rf /var/lib/apt/lists/* \
 && rm -f /etc/xdg/autostart/*.desktop /usr/share/applications/xfce4-session-logout.desktop

# The student's account, with the same starter folders as the in-app practice computer.
RUN userdel -r ubuntu 2>/dev/null || true \
 && useradd -m -u 1001 -s /bin/bash student \
 && mkdir -p /home/student/Documents /home/student/Downloads /home/student/Pictures \
 && echo "Welcome to Uptime!" > /home/student/Documents/welcome.txt \
 && touch /home/student/Downloads/lesson-notes.pdf /home/student/Pictures/wallpaper.jpg \
 && chown -R student:student /home/student

COPY unlock.sh /usr/local/bin/unlock
COPY desktop/start-desktop.sh /usr/local/bin/start-desktop
COPY desktop/xfce/ /etc/xdg/uptime/
COPY tmux.conf /etc/tmux.conf
# Git on Windows may check these out with CRLF, which bash, tmux and xfconf cannot read.
RUN sed -i 's/\r$//' /usr/local/bin/start-desktop /usr/local/bin/unlock /etc/tmux.conf /etc/xdg/uptime/*.xml && chmod 755 /usr/local/bin/start-desktop /usr/local/bin/unlock

WORKDIR /app
COPY package.json .
RUN npm install --omit=dev --no-audit --no-fund
COPY server.mjs .
EXPOSE 8080
# The server runs as root so it can start each shell, terminal and desktop as the student user.
CMD ["node", "/app/server.mjs"]
