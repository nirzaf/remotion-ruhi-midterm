param([string]$Python = ".teacher-joy-runtime/Scripts/python.exe")
$ErrorActionPreference = "Stop"

if (-not $env:TEACHER_JOY_FFMPEG) {
    $env:TEACHER_JOY_FFMPEG = (& $Python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())").Trim()
}
$manifest = Get-Content src/teacher-joy/content.json -Raw | ConvertFrom-Json -AsHashtable
for ($i = 0; $i -lt $manifest.episodes.Count; $i++) {
    $chapter = $manifest.episodes[$i]
    $last = $chapter.order[-1]
    $verified = "teacher-joy-delivery/work/$($chapter.id)/verified.json"
    if ((Test-Path $verified) -and ((Get-Content $verified -Raw | ConvertFrom-Json).renderRevision -eq 3)) { continue }
    while ($true) {
        $catalog = $null
        try {
            $catalog = Get-Content src/teacher-joy/audio.json -Raw | ConvertFrom-Json -AsHashtable
        } catch {}
        if ($catalog -and $catalog.ContainsKey("$last-reveal-1") -and $catalog["$last-reveal-1"].path -like "*/paced/*") { break }
        Start-Sleep -Seconds 8
    }
    if (Test-Path "node_modules/tsx/dist/cli.mjs") {
        node node_modules/tsx/dist/cli.mjs scripts/teacher-joy/render.ts
    } else {
        bun run teacher-joy:render
    }
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    if (!(Test-Path $verified)) { throw "Missing verified export for $($chapter.id)" }
}
bun scripts/teacher-joy/check.ts --all
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
bun run teacher-joy:documents
