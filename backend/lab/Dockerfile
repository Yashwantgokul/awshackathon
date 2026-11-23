FROM node:22-bookworm-slim

# The student's account, with the same starter folders as the in-app practice computer.
RUN useradd -m -u 1001 -s /bin/dash student \
 && mkdir -p /home/student/Documents /home/student/Downloads /home/student/Pictures \
 && echo "Welcome to EduCloud!" > /home/student/Documents/welcome.txt \
 && touch /home/student/Downloads/lesson-notes.pdf /home/student/Pictures/wallpaper.jpg \
 && chown -R student:student /home/student

# Students only get a short list of everyday commands (no curl, wget, ssh or interpreters).
RUN mkdir -p /usr/local/labbin \
 && for c in ls cat pwd mkdir touch cp mv rm rmdir head tail wc grep sort uniq date whoami find basename dirname echo; do \
      p="$(command -v "$c" || true)"; [ -n "$p" ] && [ -x "$p" ] && ln -s "$p" "/usr/local/labbin/$c" || true; \
    done \
 # Take away other ways to reach the network or run scripts: only root (the server) may use them.
 && rm -f /usr/bin/perl /usr/bin/perl5* \
 && chmod 700 /bin/bash /usr/local/bin/node \
 && chmod 700 /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/yarn /usr/local/bin/yarnpkg 2>/dev/null || true

WORKDIR /app
COPY server.mjs .
EXPOSE 8080
# The server runs as root so it can start each command as the student user.
CMD ["/usr/local/bin/node", "/app/server.mjs"]
