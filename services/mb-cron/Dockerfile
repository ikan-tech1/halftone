FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    curl \
    postgresql-client \
    bzip2 \
    xz-utils \
    && rm -rf /var/lib/apt/lists/*

COPY sync-mb-dump.sh /opt/mb-cron/sync-mb-dump.sh
RUN chmod +x /opt/mb-cron/sync-mb-dump.sh

CMD ["/opt/mb-cron/sync-mb-dump.sh"]
