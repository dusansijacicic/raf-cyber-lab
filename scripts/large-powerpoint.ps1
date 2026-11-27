$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$working = Join-Path $projectRoot 'test-results/powerpoint-large'
New-Item -ItemType Directory -Path $working -Force | Out-Null
$wasRunning = [bool](Get-Process POWERPNT -ErrorAction SilentlyContinue)
$app = $null
$report = @()
try {
    $app = New-Object -ComObject PowerPoint.Application
    foreach ($name in @('RAF_Cyber_Lab', 'RAF_Cyber_Lab_50_min')) {
        $source = Join-Path $projectRoot ('public/' + $name + '.pptx')
        $newName = $name + '_VELIKI_FONT.pptx'
        $copy = Join-Path $working $newName
        Copy-Item -LiteralPath $source -Destination $copy -Force
        $deck = $null
        try {
            # Work only on our temporary copy, never on a user's open document.
            $deck = $app.Presentations.Open($copy, 0, 0, 0)
            $animationCount = 0
            $changes = 0
            $overflow = @()
            foreach ($slide in $deck.Slides) {
                $animationCount += $slide.TimeLine.MainSequence.Count
                $textShapes = @($slide.Shapes | Where-Object { $_.HasTextFrame -eq -1 -and $_.TextFrame.HasText -eq -1 })
                foreach ($shape in $textShapes) {
                    $range = $shape.TextFrame.TextRange
                    $oldSize = [double]$range.Font.Size
                    $isCode = $range.Font.Name -like '*Consolas*'
                    $isChrome = $shape.Top -lt 60 -or $shape.Top -gt 490
                    if ($isChrome) { $size = if ($shape.Top -gt 490) {12} else {14} }
                    elseif ($isCode) { $size = [Math]::Max(18, $oldSize + 2) }
                    elseif ($oldSize -le 12) { $size = 16 }
                    elseif ($oldSize -le 17) { $size = 20 }
                    elseif ($oldSize -le 25) { $size = $oldSize + 4 }
                    else { $size = [Math]::Max(32, $oldSize + 4) }
                    $range.Font.Name = if ($isCode) {'Consolas'} else {'Tahoma'}
                    $range.Font.Size = [single]$size
                    $shape.TextFrame.AutoSize = 0
                    $shape.TextFrame2.AutoSize = 0
                    $shape.TextFrame.WordWrap = -1
                    $range.ParagraphFormat.SpaceBefore = 0
                    $range.ParagraphFormat.SpaceAfter = if ($isCode -or $isChrome -or $oldSize -ge 30) {0} else {2}
                    $range.ParagraphFormat.LineRuleWithin = -1
                    $range.ParagraphFormat.SpaceWithin = 1
                    if ($range.Text.Trim() -eq 'CYBER / LAB') {
                        $center = $shape.Left + $shape.Width / 2
                        $shape.Width = [single]130
                        $shape.Left = [single]($center - 65)
                    }
                    $changes++
                }
                foreach ($shape in $textShapes) {
                    $nextTop = [double]$deck.PageSetup.SlideHeight - 10
                    foreach ($other in $textShapes) {
                        if ($other.Id -eq $shape.Id -or $other.Top -le ($shape.Top + 3)) { continue }
                        if ($other.Left -lt ($shape.Left + $shape.Width - 3) -and ($other.Left + $other.Width) -gt ($shape.Left + 3)) {
                            $nextTop = [Math]::Min($nextTop, $other.Top - 7)
                        }
                    }
                    $needed = [double]$shape.TextFrame2.TextRange.BoundHeight + 0.5
                    $available = $nextTop - $shape.Top
                    if ($needed -gt $shape.Height -and $needed -le $available) { $shape.Height = [single]$needed }
                    if ($needed -gt ($available + 1)) {
                        # Retain visibly larger body type; report any exceptional
                        # case for manual layout correction instead of shrinking it.
                        $overflow += @{slide=$slide.SlideIndex; shape=$shape.Id; needed=[Math]::Round($needed,1); available=[Math]::Round($available,1); text=$shape.TextFrame.TextRange.Text.Substring(0,[Math]::Min(70,$shape.TextFrame.TextRange.Text.Length))}
                    }
                }
            }
            $deck.Save()
            foreach ($index in @(1,6,15)) {
                if ($index -le $deck.Slides.Count) { $deck.Slides.Item($index).Export((Join-Path $working ($name + '-' + $index + '.png')), 'PNG', 1600, 900) }
            }
            $report += @{file=$newName;slides=$deck.Slides.Count;animations=$animationCount;textBoxes=$changes;overflow=$overflow}
        }
        finally {
            if ($null -ne $deck) { $deck.Close(); [void][System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($deck) }
        }
        if ($report[-1].overflow.Count -eq 0) {
            Copy-Item -LiteralPath $copy -Destination (Join-Path $projectRoot ('public/' + $newName)) -Force
        }
    }
}
finally {
    if ($null -ne $app) {
        if (-not $wasRunning) { $app.Quit() }
        [void][System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($app)
    }
}
$report | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $working 'report.json') -Encoding UTF8
$report | ConvertTo-Json -Depth 6
if (@($report | Where-Object {$_.overflow.Count -gt 0}).Count -gt 0) { exit 1 }
