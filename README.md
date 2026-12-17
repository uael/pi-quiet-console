# pi-quiet-console

A Pi extension call to `console.log`, `info`, `warn`, `error` or `debug` writes straight to the terminal, and the TUI then shows the text over its prompt. While the TUI runs, this extension sends each such call to `~/.pi/agent/logs/console.log`. An error also shows as a notification.

```sh
pi install git:github.com/uael/pi-quiet-console
```
