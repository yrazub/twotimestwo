# TwoTimesTwo 🚀

A space-themed app for learning the multiplication table. It runs as a desktop app on macOS and Windows (Electron) and as a plain website in any browser. The interface is in English by default and also available in Ukrainian (switch with the EN/UA button or in the profile).

## Features

- **Table**: the whole table from 1 × 1 to 10 × 10 on one screen, written out as ready-made facts like "4 × 7 = 28". Clicking a column opens an enlarged table for that number.
- **Practice**: problems for the chosen numbers, answered with 4 options or an on-screen keypad, with picture cards and tips.
- **Tests**:
  - simple test: 10 problems, pick one of 4 answers;
  - typed-answer test: 10 problems, no time limit, on-screen keypad;
  - exam: 20 problems in 100 seconds; the first mistake fails the exam;
  - one minute: answer as many problems as you can in 60 seconds; every answer moves on, right or wrong, and the app keeps your record.
- **Difficulty**: a problem's difficulty is its smaller factor (×10 counts as easy). Tests aim for an average difficulty of about 5, with no repeats and few easy problems.
- **Progress**: a star map of learned facts, a "planet" for every mastered number, and test history.
- Dark and light themes, Ukrainian and English, the child's name, and a profile reset.

## Running

```bash
npm install
npm start          # open as a desktop app (Electron)
npm test           # test the problem generator
npm run dist       # build a macOS DMG (on a Mac)
npm run dist:win   # build a Windows installer (on Windows)
```

To use it in a browser, open `web/index.html`, or host the `web/` folder on any static hosting (GitHub Pages, Netlify, Cloudflare Pages). In the browser, progress is stored in that browser's local storage.

## macOS DMG

Every push to `main` and every pull request builds a DMG on GitHub Actions (workflow **Build**). Download it from the run's **Artifacts** section, open it and drag the app to **Applications**.

The app is not signed with an Apple Developer certificate, so on first launch macOS will warn about an unidentified developer. Right-click the app, choose **Open**, then confirm once.

## Windows installer

The same **Build** workflow also builds a Windows installer (`TwoTimesTwo-<version>-setup.exe`, x64 and ARM). Download the `TwoTimesTwo-windows` artifact, unzip it and run the installer. It is not code-signed, so Windows SmartScreen may show "Windows protected your PC": click **More info**, then **Run anyway**.

## Project layout

- `web/`: the app itself (HTML, CSS, plain JavaScript), works in any browser
- `web/js/generator.js`: problem generator with difficulty rules
- `web/js/i18n.js`: all interface texts in Ukrainian and English
- `main.js`: Electron wrapper that opens `web/index.html`
- `tests/`: tests for the generator (`npm test`)
