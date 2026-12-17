# pi-quiet-console

Keeps the console output of [Pi](https://pi.dev) extensions off the prompt.

An extension's call to `console.log`, `info`, `warn`, `error` or `debug` writes straight to the terminal, and the TUI then shows the text over its prompt. While the TUI runs, this extension sends each such call to `~/.pi/agent/logs/console.log` instead. An error also shows as a notification, so that nothing fails in silence.

## Install

```sh
pi install git:github.com/uael/pi-quiet-console
```

## Use

Nothing to call. Read what extensions wrote with `tail -f ~/.pi/agent/logs/console.log`.
