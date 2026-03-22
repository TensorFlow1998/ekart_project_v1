# Multi-stage build for Spring Boot services
FROM docker.io/library/maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app

# Copy parent POM
COPY pom.xml .
# Copy all service POMs to satisfy Maven reactor
COPY api-gateway/pom.xml api-gateway/pom.xml
COPY user-service/pom.xml user-service/pom.xml
COPY inventory-service/pom.xml inventory-service/pom.xml
COPY order-service/pom.xml order-service/pom.xml
COPY payment-service/pom.xml payment-service/pom.xml
COPY notification-service/pom.xml notification-service/pom.xml

# Download dependencies
RUN mvn dependency:go-offline -pl api-gateway -am -q

# Copy source and build
COPY api-gateway/src api-gateway/src
RUN mvn clean package -pl api-gateway -am -DskipTests -q

FROM docker.io/library/eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/api-gateway/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
