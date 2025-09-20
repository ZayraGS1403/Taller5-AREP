FROM openjdk:21-jdk-slim

WORKDIR /app

# Copiar el JAR de la aplicación
COPY target/taller5-0.0.1-SNAPSHOT.jar app.jar

# Variables de entorno para la base de datos
ENV SERVER_PORT=8080
ENV DB_URL=jdbc:mysql://107.21.55.76:3306/propiertiesDB
ENV DB_USERNAME=zayra
ENV DB_PASSWORD=zayra1234560

# Exponer el puerto
EXPOSE 8080

# Comando para ejecutar la aplicación
ENTRYPOINT ["java", "-jar", "app.jar"]
