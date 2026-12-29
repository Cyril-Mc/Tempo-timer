# Keyboard Timer

A keyboard-friendly timer built with plain HTML, CSS and JavaScript. Set minutes and seconds with the arrow keys, count up or down, name your timer, switch to a live clock, and get a big blinking **Time's Up!** alert when the time runs out. It also works on phones, with on-screen controls.

**Live demo:** https://YOUR-USERNAME.github.io/keyboard-timer/

<!-- Add a screenshot or short screen recording here, for example:
![Keyboard Timer screenshot](screenshot.png)
-->

## Features

- Set the time with the keyboard: left and right arrows pick minutes or seconds, up and down change the value
- Count **down** (descending) or **up** (ascending)
- Add an optional title, such as "Preaching"
- A red, blinking **Time's Up!** banner in the middle of the screen when time is up
- Switch to a live clock that shows the current time and date
- Responsive layout with on-screen controls for touch devices
- Follows the device's light or dark mode
- Accurate timing: the countdown is measured against the real clock, so it stays correct even if the browser slows the page down
- No libraries, no build step, no dependencies

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Select minutes / seconds |
| `↑` / `↓` | Increase / decrease the selected value by 1 (hold `Shift` for 10) |
| `Space` | Start or pause |
| `R` | Reset everything to `00:00` |
| `D` | Count down (descending) |
| `A` | Count up (ascending) |
| `C` | Switch between the timer and the clock |
| `Enter` / `Esc` | Leave the title box so the shortcuts work again |

While you are typing in the title box, the shortcuts are switched off, so you can type letters like "R" freely.

## Touch controls

On phones and tablets, buttons replace the keys:

- **Min** / **Sec** choose which part of the time to edit
- **−** / **+** change it by 1 (press and hold to go faster)
- **Descending** / **Ascending** choose the counting order
- **Clock** / **Timer** switch the view
- Tap the red banner to dismiss it

## Run it locally

No installation is needed.

1. Download or clone this repository.
2. Open `index.html` in your browser.

```bash
git clone https://github.com/YOUR-USERNAME/keyboard-timer.git
cd keyboard-timer
```

## Project structure

```
keyboard-timer/
├── index.html   # page structure
├── style.css    # layout, theme, mobile styles, the Time's Up banner
└── script.js    # timer logic, keyboard and touch controls, clock
```

## How it works

- **State and rendering are separate.** Variables such as `minutes`, `seconds`, `elapsed` and `mode` hold the data. One `render()` function redraws the screen from them after every change.
- **Accurate timing.** Browsers can delay `setInterval`, especially in background tabs, so counting ticks drifts. Instead, the timer records the start time with `Date.now()` and works out how much real time has passed on every check.
- **Count up or down from the same data.** Descending shows `total - elapsed` and ascending shows `elapsed`. Only the displayed number changes.
- **CSS handles the views.** JavaScript sets a `data-view` attribute on the page and adds an `on` class to the banner. The CSS decides what to show and hide.
- **One set of logic for keys and touch.** Keyboard shortcuts and touch buttons call the same functions (`select`, `adjust`, `setMode`, `toggleView`).

## Possible improvements

- A sound when time is up
- Saving the last timer and title with `localStorage`
- Installable offline support (PWA)

## Hosting on GitHub Pages

1. Push the files to a GitHub repository.
2. Open **Settings**, then **Pages**.
3. Under **Branch**, choose `main` and click **Save**.
4. After about a minute, the site is live at `https://YOUR-USERNAME.github.io/keyboard-timer/`.

## License

Add a license of your choice, for example MIT.
