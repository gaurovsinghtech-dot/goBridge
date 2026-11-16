<#
  ai-loop.ps1  -  OpenCode (prompt) -> Claude Code (plan + code) -> Gemini (test review) -> loop

  Usage:
    ./ai-loop.ps1 "add export to CSV on contacts page"
    ./ai-loop.ps1 "fix login redirect" -TestCmd "npm run build && npm test" -MaxRounds 5
#>
param(
    [Parameter(Mandatory = $true)][string]$Idea,
    [string]$TestCmd   = "npm test",
    [int]   $MaxRounds = 3,
    [switch]$NoBranch
)

$ErrorActionPreference = "Stop"
$ai = ".ai"
New-Item -ItemType Directory -Force -Path $ai | Out-Null

function Step($msg) { Write-Host "`n=== $msg ===" -ForegroundColor Cyan }

# --- 0. Safety: work on a new git branch so main stays clean ---
if (-not $NoBranch) {
    $branch = "ai/" + (Get-Date -Format "yyyyMMdd-HHmm")
    git checkout -b $branch | Out-Null
    Write-Host "Working on branch $branch"
}

# --- 1. OpenCode: turn the raw idea into a clear task spec ---
Step "1/3 OpenCode: optimizing prompt"
opencode run @"
Do NOT write any code. Read the codebase and rewrite this request into a clear task spec.
Save it to .ai/task.md with sections: Goal, Files involved, Requirements (checklist),
Acceptance criteria, Out of scope.
Request: $Idea
"@
if (-not (Test-Path "$ai/task.md")) { throw "OpenCode did not create .ai/task.md" }

# --- 2. Claude Code: plan + implement ---
Step "2/3 Claude Code: planning and coding"
claude -p @"
Read .ai/task.md. Write a short plan, then implement it.
When done, write .ai/status.md: what changed, files touched, how to test.
"@ --permission-mode acceptEdits

# --- 3. Test -> review -> fix loop ---
for ($round = 1; $round -le $MaxRounds; $round++) {
    Step "3/3 Testing (round $round of $MaxRounds)"

    cmd /c "$TestCmd 2>&1" | Tee-Object -FilePath "$ai/test-output.txt"
    $passed = ($LASTEXITCODE -eq 0)

    if ($passed) {
        Write-Host "`nALL TESTS PASSED in round $round" -ForegroundColor Green
        git add -A
        git commit -m "AI: $Idea" | Out-Null
        Write-Host "Committed. Review the diff, then merge the branch."
        exit 0
    }

    # Gemini (same model family as Antigravity) turns raw test output into a fix report
    Get-Content "$ai/test-output.txt" -Raw | gemini -p @"
You are a QA tester. Do not write code. Using the test output on stdin, plus .ai/task.md
and .ai/status.md, write a report with: RESULT: FAIL, then for each failure:
what failed, error output, suspected file/line, expected behavior.
"@ | Out-File -Encoding utf8 "$ai/test-report.md"

    Write-Host "Tests failed - sending report to Claude" -ForegroundColor Yellow
    claude -c -p "Tests failed. Fix ONLY the failures in .ai/test-report.md, then update .ai/status.md." --permission-mode acceptEdits
}

Write-Host "`nStill failing after $MaxRounds rounds. See .ai/test-report.md" -ForegroundColor Red
exit 1
