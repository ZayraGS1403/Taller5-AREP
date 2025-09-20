FROM mysql:8.0

ENV MYSQL_ROOT_PASSWORD=admin12350
ENV MYSQL_DATABASE=propiertiesDB
ENV MYSQL_USER=zayra
ENV MYSQL_PASSWORD=zayra1234560

COPY init.sql /docker-entrypoint-initdb.d/


EXPOSE 3306


VOLUME /var/lib/mysql