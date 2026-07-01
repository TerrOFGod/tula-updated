$basePath = "packages\frontend\src"

function Move-Dir {
    param (
        [string]$oldPath,
        [string]$newPath
    )
    if (Test-Path $oldPath) {
        $parent = Split-Path $newPath
        if (-not (Test-Path $parent)) {
            New-Item -ItemType Directory -Force -Path $parent | Out-Null
        }
        Move-Item -Path $oldPath -Destination $newPath -Force
        Write-Host "Moved $oldPath to $newPath"
    } else {
        Write-Host "Warning: $oldPath does not exist"
    }
}

# 1. Move features
# Using robocopy to bypass locks if possible, but Move-Item might be enough
Move-Dir "$basePath\features\canvas" "$basePath\widgets\graph-canvas"
Move-Dir "$basePath\features\nodes" "$basePath\entities\node"
Move-Dir "$basePath\features\forms" "$basePath\shared\ui\forms"

# 2. Move shared schema-form to feature
Move-Dir "$basePath\shared\schema-form" "$basePath\features\schema-form"

# 3. Create new features
New-Item -ItemType Directory -Force -Path "$basePath\features\simulation-run" | Out-Null
New-Item -ItemType Directory -Force -Path "$basePath\features\node-edit" | Out-Null
New-Item -ItemType Directory -Force -Path "$basePath\features\graph-import" | Out-Null

# 4. Move infrastructure out of shared
Move-Dir "$basePath\shared\api" "$basePath\infrastructure\api"
Move-Dir "$basePath\shared\adapters" "$basePath\infrastructure\adapters"

# 5. Move state out of shared
Move-Dir "$basePath\shared\store" "$basePath\state\store"

Write-Host "Frontend moved."
