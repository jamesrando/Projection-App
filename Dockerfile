FROM node:22-alpine AS client
WORKDIR /src/ProjectionApp.Client
COPY ProjectionApp.Client/package.json ProjectionApp.Client/package-lock.json ./
RUN npm ci
COPY ProjectionApp.Client/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ProjectionApp.Domain/ ProjectionApp.Domain/
COPY ProjectionApp.Application/ ProjectionApp.Application/
COPY ProjectionApp.Infrastructure/ ProjectionApp.Infrastructure/
COPY ProjectionApp.Api/ ProjectionApp.Api/
RUN dotnet publish ProjectionApp.Api/ProjectionApp.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
LABEL org.opencontainers.image.source="https://github.com/jamesrando/Projection-App" \
      org.opencontainers.image.description="Personal finance projection calculator" \
      org.opencontainers.image.licenses="Apache-2.0"
WORKDIR /app
COPY --from=build /app/publish .
COPY --from=client /src/ProjectionApp.Client/dist ./wwwroot

ENV ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080

RUN mkdir -p /app/data && chown "$APP_UID" /app/data
USER $APP_UID
VOLUME /app/data

ENTRYPOINT ["dotnet", "ProjectionApp.Api.dll"]
