param(
    [string[]]$Services = @("gateway", "identity-service", "audit-service", "infra-service", "demo-service"),
    [string]$Tag = "local",
    [string]$Registry = "",
    [switch]$Push
)

foreach ($svc in $Services) {
    $image = if ($Registry) { "$Registry/$svc`:$Tag" } else { "nestjs-bp/$svc`:$Tag" }
    Write-Host "Building $image ..."
    docker build --build-arg SERVICE=$svc -t $image -f dockerfile .
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    if ($Push -and $Registry) {
        docker push $image
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }
}
