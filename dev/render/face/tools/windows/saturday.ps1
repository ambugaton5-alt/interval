param([switch]$WithDrive)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
. "$PSScriptRoot/console.ps1"
if (!$env:GITHUB_ACTIONS -or (Test-Path G:\)) { throw 'Expected a clean hosted runner with no G drive' }
$root = $PWD.Path
$tree = Join-Path (Split-Path $root) 'one-neck'
$drive = Join-Path $env:RUNNER_TEMP 'Test drive'
$face = 'dev/render/face'

# A shallow Actions checkout starts with only the job branch.
git fetch --depth=1 origin one-neck:refs/remotes/origin/one-neck
# SATURDAY.md, Get it. Keep the directory with a space in its name.
git fetch origin one-neck
git worktree add "$tree" one-neck
try {
    Set-Location $tree
    git pull origin one-neck
    if ((git rev-parse HEAD) -ne (git rev-parse origin/one-neck)) { throw 'Wrong worktree' }
    if ($WithDrive) {
        New-Item -ItemType Directory $drive | Out-Null
        subst G: "$drive"
        if (!(Test-Path G:\)) { throw 'No test drive' }
    }
    Invoke-Window "$face/Check this PC.cmd" @('matches origin/one-neck', 'Port 41731 is free') -TimeoutSec 60
    # Now try this push's fixes in the same path. Never write to the one-neck branch.
    git switch --detach $env:GITHUB_SHA
    node --test "$face/tools/pc-check.test.cjs" "$face/tools/measure.test.cjs"
    if ($WithDrive) {
        $env:IV_WRITTEN = 'G:\interval-sounds'
        node "$face/tools/windows/fixture.mjs"
    }
    $styles = 'funk','rock','lowriff','gallop','swing' | ForEach-Object { "$_ ready in" }
    $ready = @('1 of 3','Every recording is ready','2 of 3','3 of 3','The recordings are ready','tried in five styles') + $styles
    $check = @('Found Chrome','Port 41731 is free','All decoded parts are present')
    $live = @('Leave this window open','127\.0\.0\.1:41731/stage.html',"app's own recordings")
    if ($WithDrive) {
        $ready += @('Metal and prog are played by the new band','Close this and open')
        $check += 'The new band has its book'
        $live += 'It has its book'
    } else {
        $ready += @('Connect the G: drive','NOT YET','You can open')
        $check += @('Connect the G: drive','The new band has no book')
        $live += 'It has no book'
    }
    Invoke-Window "$face/Get ready.cmd" $ready -Reject @('Fetching the scores first','Error:','could not be prepared')
    Invoke-Window "$face/Check this PC.cmd" $check -TimeoutSec 60
    try {
        Invoke-Window "$face/One neck.cmd" $live -TimeoutSec 90 -WhileOpen {
            node "$face/tools/windows/play.cjs"
            if ($LASTEXITCODE) { throw 'Playback or export failed' }
        }
    } finally {
        Invoke-Window "$face/Time the neck.cmd" @('No hardware graphics card in Chrome') -Reject @('held 60','dropped below 60','Run Light Test') -TimeoutSec 320
    }
} finally {
    Set-Location $root
    if ($WithDrive -and (Test-Path G:\)) { subst G: /D }
    # Only the throwaway worktree created above, including its local decoded samples.
    git worktree remove --force "$tree"
}
