# Typing Speed Test

A clean, keyboard-first typing speed test (in the style of Monkeytype) built with plain HTML, CSS and JavaScript.

## Features

- 15s / 30s / 60s test lengths
- Live WPM, accuracy and countdown while you type
- Per-character feedback: correct, wrong and extra letters, plus wavy underline on missed words
- Blinking caret and smooth line scrolling
- Results screen: WPM, accuracy, correct/wrong characters
- Personal best WPM saved per test length (localStorage)
- **Tab** to restart instantly

## How WPM is calculated

Standard formula: correctly typed characters ÷ 5, divided by minutes elapsed. Spaces after a correctly typed word count as correct characters.

## Run it

Open `index.html` in any browser — no install, no build step.

## Tech

- HTML5, CSS3 (custom properties, keyframe animations)
- Vanilla JavaScript (DOM rendering, keyboard events, localStorage)
