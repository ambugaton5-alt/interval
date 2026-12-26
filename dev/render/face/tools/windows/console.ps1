# For windows-latest (pwsh). Pipes would change what Node prints and hide
# encoding and wrapping errors. Read the actual cmd window, including pause.
param([int]$ReadWindow)
# AttachConsole replaces this process's own console. Read from a separate
# pwsh so the runner still has working handles to start Git and Chrome.
if ($ReadWindow) {
    Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.ComponentModel;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;

public static class IntervalConsole {
    struct Point { public short X, Y; }
    struct Info {
        public Point Size, Cursor;
        public short Attributes, Left, Top, Right, Bottom;
        public Point Maximum;
    }
    [DllImport("kernel32.dll")] static extern bool FreeConsole();
    [DllImport("kernel32.dll")] static extern bool AttachConsole(int pid);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern SafeFileHandle CreateFile(string file, uint access, uint share,
        IntPtr security, uint disposition, uint flags, IntPtr template);
    [DllImport("kernel32.dll", SetLastError=true)]
    static extern bool GetConsoleScreenBufferInfo(SafeFileHandle file, out Info info);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool ReadConsoleOutputCharacter(SafeFileHandle file,
        [Out] char[] chars, int count, Point start, out int read);

    public static string Read(int pid) {
        FreeConsole();
        if (!AttachConsole(pid)) return ""; // conhost can still be starting
        try {
            using var file = CreateFile("CONOUT$", 0x80000000, 3, IntPtr.Zero, 3, 0, IntPtr.Zero);
            if (file.IsInvalid || !GetConsoleScreenBufferInfo(file, out var info))
                throw new Win32Exception();
            var text = new StringBuilder();
            var row = new char[info.Size.X];
            for (short y = 0; y <= info.Cursor.Y; y++) {
                if (!ReadConsoleOutputCharacter(file, row, row.Length, new Point {Y=y}, out var n))
                    throw new Win32Exception();
                string line = new string(row, 0, n).TrimEnd(' ');
                // A full row wraps without a newline, even in the middle of a word.
                if (line.Length == row.Length) text.Append(line);
                else text.AppendLine(line);
            }
            return text.ToString();
        } finally { FreeConsole(); }
    }
}
'@
    $last = ''
    while (Get-Process -Id $ReadWindow -ErrorAction SilentlyContinue) {
        $capture = [IntervalConsole]::Read($ReadWindow)
        if ($capture -ne $last) { $capture; $last = $capture }
        Start-Sleep -Milliseconds 350
    }
    return
}

function Invoke-Window {
    param(
        [string]$Path, [string[]]$Expect, [string[]]$Reject = @(),
        [int]$TimeoutSec = 900, [scriptblock]$WhileOpen
    )
    $file = Get-Item -LiteralPath $Path -ErrorAction Stop
    Write-Host "Opening $($file.Name)"
    # Use the Windows shell association, as Explorer does. No /k or redirected I/O.
    $window = Start-Process -FilePath $file.FullName -WorkingDirectory $file.DirectoryName -PassThru -ErrorAction Stop
    $reader = Start-Job -FilePath "$PSScriptRoot/console.ps1" -ArgumentList $window.Id
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $screen = ''
    $ready = $null
    try {
        while ($true) {
            if ($window.HasExited) { throw "$($file.Name) closed before it could be read" }
            foreach ($capture in (Receive-Job $reader -ErrorAction Stop)) { $screen = $capture }
            if ($reader.State -ne 'Running') { throw 'Console reader ended early' }
            $words = $screen -replace '\s+', ' '
            $missing = @($Expect | Where-Object { $words -notmatch $_ })
            foreach ($pattern in $Reject + @('[\ufffd\u00c2\u00c3\u00e2\u2500-\u259f]')) {
                if ($words -match $pattern) { throw "$($file.Name) showed unexpected text matching $pattern" }
            }
            $paused = $words -match 'Press any key to continue'
            if ($paused -or ($WhileOpen -and !$missing.Count)) {
                if ($null -eq $ready) { $ready = $clock.Elapsed.TotalSeconds }
                if ($clock.Elapsed.TotalSeconds - $ready -ge 2) { break }
            } else { $ready = $null }
            if ($clock.Elapsed.TotalSeconds -gt $TimeoutSec) {
                throw "$($file.Name) timed out. Missing $missing. Pause seen? $paused"
            }
            Start-Sleep -Milliseconds 350
        }
        if ($missing.Count) { throw "$($file.Name) missing from console buffer at pause: $missing" }
        if ($WhileOpen) {
            if ($paused) { throw "$($file.Name) stopped unexpectedly at pause" }
            & $WhileOpen
            if ($window.HasExited) { throw "$($file.Name) closed during playback" }
        }
    } finally {
        if (!$window.HasExited) { $window.Kill($true); $window.WaitForExit() }
        $window.Dispose()
        Remove-Job $reader -Force
        # Keep the transcript local. Publish only the launchers' own status lines.
        foreach ($line in $screen -split '\r?\n') {
            if ($line -match '^(?:[123] of 3 |Ready |NOT YET |Found |Empty |Missing |Check |Off |New |Close |You can open |Leave this window |The page: |Face alone: |The new band |It has |INCOMPLETE |Press any key |Port 41731 |Every recording |This stopped: |The band.s book is at |(?:funk|rock|lowriff|gallop|swing) +ready in )') {
                Write-Host "  $line"
            }
        }
    }
}
