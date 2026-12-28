param(
    [string[]]$Services = @("gateway", "identity-service", "audit-service", "infra-service", "demo-service"),
    [string]$Tag = "local",
    [string]$Registry = "",
    [switch]$Push
)

$meta = @{
    "gateway"          = @{ Port = "7002"; HealthPath = "/health/live" }
    "identity-service" = @{ Port = "7003"; HealthPath = "/system/health/live" }
    "audit-service"    = @{ Port = "7004"; HealthPath = "/audit/health" }
    "infra-service"    = @{ Port = "7005"; HealthPath = "/infra/health" }
    "demo-service"     = @{ Port = "7006"; HealthPath = "/demo/health" }
}

foreach ($svc in $Services) {
    $cfg = $meta[$svc]
    if (-not $cfg) {
        Write-Error "Unknown service: $svc"
        exit 1
    }
    $image = if ($Registry) { "$Registry/$svc`:$Tag" } else { "nestjs-bp/$svc`:$Tag" }
    Write-Host "Building $image (port=$($cfg.Port), health=$($cfg.HealthPath)) ..."
    docker build `
        --build-arg SERVICE=$svc `
        --build-arg PORT=$($cfg.Port) `
        --build-arg HEALTH_PATH=$($cfg.HealthPath) `
        -t $image `
        -f dockerfile .
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    if ($Push -and $Registry) {
        docker push $image
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }
}
