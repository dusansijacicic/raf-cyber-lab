$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$outputDirectory = Join-Path $projectRoot 'test-results'
New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
$wasRunning = [bool](Get-Process POWERPNT -ErrorAction SilentlyContinue)
$powerpoint = $null
try {
    $powerpoint = New-Object -ComObject PowerPoint.Application
    foreach ($deckName in @('RAF_Cyber_Lab.pptx', 'RAF_Cyber_Lab_50_min.pptx')) {
        $deckPath = Join-Path $projectRoot ('public/' + $deckName)
        $deck = $null
        try {
            $deck = $powerpoint.Presentations.Open($deckPath, -1, 0, 0)
            $animationCount = 0
            $overflow = @()
            foreach ($slide in $deck.Slides) {
                $animationCount += $slide.TimeLine.MainSequence.Count
                foreach ($shape in $slide.Shapes) {
                    if ($shape.HasTextFrame -eq -1 -and $shape.TextFrame.HasText -eq -1) {
                        if ($shape.TextFrame2.TextRange.BoundHeight -gt ($shape.Height + 2)) {
                            $overflow += ('slide ' + $slide.SlideIndex + ': ' + $shape.TextFrame.TextRange.Text.Substring(0, [Math]::Min(65, $shape.TextFrame.TextRange.Text.Length)))
                        }
                    }
                }
            }
            Write-Output ($deckName + ': slides=' + $deck.Slides.Count + ', native animations=' + $animationCount + ', overflowing text boxes=' + $overflow.Count)
            foreach ($entry in $overflow) { Write-Output $entry }
            if ($deckName -eq 'RAF_Cyber_Lab.pptx') {
                foreach ($index in @(1, 3, 6, 7, 18, 24)) {
                    $deck.Slides.Item($index).Export((Join-Path $outputDirectory ('powerpoint-' + $index + '.png')), 'PNG', 1600, 900)
                }
            }
        }
        finally { if ($null -ne $deck) { $deck.Close(); [void][System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($deck) } }
    }
}
finally {
    if ($null -ne $powerpoint) {
        if (-not $wasRunning) { $powerpoint.Quit() }
        [void][System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($powerpoint)
    }
}
