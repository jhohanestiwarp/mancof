# Fase intermedia: Eclipse Temurin Java 21.0.13+9
FROM debian:trixie-slim AS jdk

ARG TEMURIN_URL=https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13%2B9/OpenJDK21U-jdk_x64_linux_hotspot_21.0.13_9.tar.gz
ARG TEMURIN_SHA256=d7f5d5cf865a2902b70ff549b97586a7d3f234e016f041ab447ea740c7d66d1c

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl tar gzip \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /opt/java/openjdk \
    && curl --fail --silent --show-error --location "$TEMURIN_URL" --output /tmp/temurin.tar.gz \
    && printf '%s  %s\n' "$TEMURIN_SHA256" /tmp/temurin.tar.gz | sha256sum --check --status \
    && tar --extract --gzip --file /tmp/temurin.tar.gz --strip-components=1 --directory /opt/java/openjdk \
    && rm -f /tmp/temurin.tar.gz \
    && /opt/java/openjdk/bin/java -version 2>&1 | grep --fixed-strings '21.0.13' \
    && /opt/java/openjdk/bin/javac -version 2>&1 | grep --fixed-strings '21.0.13'

# Fase de construcción de Node.js 22 sobre Debian Trixie
FROM node:22-trixie AS build
ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="$JAVA_HOME/bin:$PATH"

COPY --from=jdk $JAVA_HOME $JAVA_HOME

ARG NPM_TOKEN
WORKDIR /app

COPY . .
RUN java -version && \
    npm ci --frozen-lockfile && \
    npm run build:prod && \
    npm prune --omit=dev && \
    printf '%s\n' \
      "process.env.APP_VERSION = require('./package.json').version;" \
      "require('./dist/apps/http-app/main.js');" \
      > /app/container-entrypoint.js

# Fase de producción mínima Distroless: sin shell, npm, npx, yarn ni corepack
FROM gcr.io/distroless/nodejs22-debian13:nonroot@sha256:10747a1323be68f206aed893599d43e6697ad67257e7c42703553f99fbce3d33 AS production

WORKDIR /app

ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="$JAVA_HOME/bin:$PATH"
ENV LANG=C.UTF-8
ENV TZ=America/Santo_Domingo

# El mismo JDK Java 21.0.13+9 utilizado durante la construcción.
COPY --from=build $JAVA_HOME $JAVA_HOME

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/container-entrypoint.js ./

EXPOSE 3432

USER 65532:65532
ENTRYPOINT ["/nodejs/bin/node"]
CMD ["container-entrypoint.js"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD ["/nodejs/bin/node", "-e", "require('http').get('http://localhost:3432/api/', response => process.exit(response.statusCode < 500 ? 0 : 1)).on('error', () => process.exit(1))"]
