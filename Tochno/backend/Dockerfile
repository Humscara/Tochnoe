# multi-stage Dockerfile for the TaskFlow API
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# copy csproj and restore first to leverage layer cache
COPY ["TaskFlow.csproj", "./"]
RUN dotnet restore "TaskFlow.csproj"

# copy everything and publish
COPY . .
RUN dotnet publish "TaskFlow.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

# optional: secret or settings via environment
ENV ASPNETCORE_URLS=http://+:80
ENTRYPOINT ["dotnet", "TaskFlow.dll"]
