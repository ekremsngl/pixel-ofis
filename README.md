# Pixel Ofis

[Türkçe](README.tr.md)

![Pixel Ofis overlooking the Bosphorus on a rainy night](screenshots/bogaz-gece-en.png)

Pixel Ofis shows AI leads and subagents at work in a live pixel-art office. It reads a local event log and uses **near-zero AI tokens**. Claude Code and Codex can report activity through hooks. You can also track Codex and Antigravity commands with `ofis_run.py`. The wrapped agents use their CLI’s usual account and usage limits.

Choose day, night, automatic lighting, or the holiday scene. Set the weather manually or look up live weather for a city. The ambient sound and turntable have separate volume controls. The **TR/EN** button switches the interface language.

![Pixel Ofis on a clear day](screenshots/gunduz-acik-en.png)

![Pixel Ofis in the holiday scene on a snowy night](screenshots/yilbasi-gece-en.png)

## Supported surfaces

| Surface | Support |
| --- | --- |
| Claude Code CLI | Yes, with local hooks |
| Claude Code desktop app | Yes, with local hooks |
| Codex CLI | Yes, with local hooks or the wrapper |
| Codex desktop app | Yes, with local hooks |
| ChatGPT desktop app’s local Codex | Yes, with local hooks |
| Codex in VS Code | Untested |
| ChatGPT web / Codex cloud tasks | No. Cloud sessions cannot reach your computer’s local hooks. |
| Antigravity CLI | Yes, with the wrapper |

## Install, start, and uninstall

Download or clone the repository and open a terminal in its root. You need Python 3.11 or later and a current browser. Pixel Ofis uses the Python standard library. Run the commands below from the directory you plan to keep, since hook commands use absolute paths.

| Action | Windows | macOS and Linux |
| --- | --- | --- |
| Preview the hook changes | `python -m ofis.install --dry-run` | `python3 -m ofis.install --dry-run` |
| Install both sets of hooks | `python -m ofis.install` | `python3 -m ofis.install` |
| Start the server and open the office | `python -m ofis.open` | `python3 -m ofis.open` |
| Uninstall both sets of hooks | `python -m ofis.install --uninstall` | `python3 -m ofis.install --uninstall` |

On Windows, `py -3` also works if the Python launcher can find your installation. Add `--claude` or `--codex` to any installer command to select one integration. The installer merges settings and backs up every file it changes with a `.bak-<timestamp>` suffix. Uninstall from the same repository directory to remove its hook entries. Your local event history remains available.

- **Codex** — Open **Settings > Hooks** in the app or run `/hooks` in the CLI and trust the Pixel Ofis hooks. Trust resets whenever `hooks.json` changes.
- **Claude Code** — Restart open sessions to load updated hooks.

The launcher starts a background server and opens [Pixel Ofis](http://127.0.0.1:8765) in your default browser. For a foreground server you can stop with `Ctrl+C`, run `python server.py` on Windows or `python3 server.py` on macOS and Linux. Use `--port 8766` with the launcher or server to override the configured port. You can also point a Windows desktop shortcut at `ofis-ac.ps1`. It starts the server in a minimized window if needed, and closing that window stops the instance it started.

To try the scene without an AI run, open `web/index.html?mock=1` in your browser or append `?mock=1` to the office URL. To write sample events into the local log, run `python demo.py --fast` on Windows or `python3 demo.py --fast` on macOS and Linux. Without `--fast`, a demo takes about a minute. Add `--loop` to repeat it until you press `Ctrl+C`.

## Wrap a command

Pass the agent command and its arguments after `--`. The wrapper shows stdout live, inherits stdin and stderr, and records the start, result, and any error code.

**Windows (PowerShell)**

```powershell
python ofis_run.py --agent codex --model gpt --role implementer --task "Draft an office page" -- codex.cmd exec "Draft an office page"
```

**macOS and Linux**

```sh
python3 ofis_run.py --agent codex --model gpt --role implementer --task "Draft an office page" -- codex exec "Draft an office page"
```

If your Codex hooks are active too, Codex reports its own activity alongside the wrapper’s run. Use `--agent antigravity` for Antigravity and `--name` to set a displayed name. The supported character types are `lead`, `claude`, `codex`, and `antigravity`. To log events manually, run `python -m ofis.log_event --help` (use `python3` on macOS and Linux). Give the start and finish the same `--run-id`.

## Settings

Copy `config.example.json` to `config.json` to set the port, the default live-weather city, or the default language. Git ignores the local file.

| Key | Default and values |
| --- | --- |
| `port` | `8765`. The server and launcher accept `--port` to override it. |
| `weather_city` | Istanbul. A city you choose in the browser takes precedence. |
| `language` | `auto` uses Turkish for browser languages starting with `tr` and English otherwise. You can set `en` or `tr`. The language button saves your choice in the browser and takes precedence. |

Set `PIXEL_OFIS_DATA_DIR` in the environment of the server, wrappers, and hook-running clients to use a different data directory. Relative paths are resolved from the repository root. The installer uses your normal home directory unless `PIXEL_OFIS_HOME` is set. `PIXEL_OFIS_LEAD_MODEL` can supply the Claude Code lead’s model label when it is unavailable from the hook or transcript.

## Privacy and outputs

Agent data stays on your machine. The server listens on `127.0.0.1` and has no login. The only external requests from the viewer are Open-Meteo city lookups and forecasts when live weather is selected. Those requests send the city name or coordinates.

- `data/events.jsonl` contains timestamps, run IDs, names, models, roles, short task descriptions, status, and output references. Hooks do not log the lead’s prompt text.
- `data/pending_agents.json` holds Claude Code subagent descriptions and model hints until they are matched or pruned during a later hook. `data/hook_errors.log` contains hook errors when they occur.
- `data/outputs/` stores subagents’ final messages when available (up to 200 KiB per message) and wrapped commands’ captured stdout. Pixel Ofis keeps up to 200 output files. Claude Code can recover a missing final message from its local subagent transcript where supported.

Open an output with the disclosure button in **Recent events**. A wrapped Codex response may be shown above its full stdout if the wrapper recognizes the `codex exec` output format. The viewer previews images and links to other mentioned files under your home directory. Git ignores the default `data/` directory.

The office and Tasks table read up to the latest 500 event lines. Completed tasks appear for 90 seconds, and open tasks expire after two hours. Recent events show up to 12 non-lead entries, including older entries when needed.

## Troubleshooting

- If Codex hooks do not fire, check **Settings > Hooks** or `/hooks` and trust the hooks again. Restart Claude Code sessions after installing or removing hooks. If you moved the repository, run the installer from the new location and remove the old hook commands from the client settings.
- On Windows, Codex runs hooks through PowerShell. The installer uses `-EncodedCommand` with UTF-16LE to invoke the quoted Python and script paths and return Python’s exit code. Re-run the installer if you previously configured a hook by pasting two quoted paths into the command field. Claude Code uses the two quoted paths with forward slashes.
- If the office does not start, run the foreground command to see the error. Check whether another process is using the port or assign a different port.

## Tests

Run `python -m unittest discover -s tests` from the repository root. Use `python3` on macOS and Linux or `py -3` on Windows if that is how you launch Python. Tests use temporary data and home directories, and check JavaScript syntax when Node.js is available. GitHub Actions is configured for macOS, Ubuntu, and Windows with Python 3.11 and 3.12. macOS has yet to be tested manually on a physical Mac.
