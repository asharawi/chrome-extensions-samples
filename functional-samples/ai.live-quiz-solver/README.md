# Live Quiz Solver AI

This sample demonstrates using Chrome's on-device LanguageModel API to assist with live quiz questions in a side panel.

## Overview

The extension opens a side panel where you can paste a quiz question and answers. It can also capture selected text from the active page via a context menu or the "Use selection" button. The on-device LanguageModel API then suggests the best answer with a short explanation.

## Running this extension

1. Clone this repository.
2. Load this directory in Chrome as an [unpacked extension](https://developer.chrome.com/docs/extensions/mv3/getstarted/development-basics/#load-unpacked).
3. Select a quiz question on a page and use the "Solve quiz selection" context menu (or open the side panel from the extension icon).
4. Click "Solve quiz" to generate a suggested answer.
