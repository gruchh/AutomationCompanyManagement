FROM registry.access.redhat.com/ubi9 AS ubi-micro-build
RUN mkdir -p /mnt/rootfs
RUN dnf install --installroot /mnt/rootfs \
    bash curl \
    --releasever 9 --setopt install_weak_deps=false --nodocs -y && \
    dnf --installroot /mnt/rootfs clean all && \
    rpm --root /mnt/rootfs -e --nodeps setup

FROM quay.io/keycloak/keycloak:26.0.6
COPY --from=ubi-micro-build /mnt/rootfs /
USER root
COPY init-users.sh /opt/keycloak/bin/init-users.sh
RUN chmod +x /opt/keycloak/bin/init-users.sh
USER keycloak
COPY realm-export.json /opt/keycloak/data/import/realm-export.json
ENV KC_DB=postgres
ENV KC_HTTP_ENABLED=true
ENV KC_HEALTH_ENABLED=true
ENV KC_HOSTNAME_STRICT=false
RUN /opt/keycloak/bin/kc.sh build
ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]