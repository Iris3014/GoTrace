# GoTrace

GoTrace is a browser-based network diagnostics tool with a Go backend. Enter a public website URL or hostname to inspect DNS resolution, TCP connectivity and HTTP response timing.

## Architecture

The diagram below shows how a request moves from the browser UI through the local Go API and network analysis stages.

![GoTrace architecture diagram](docs/images/gotrace-architecture.webp)

## Features

- Accepts a URL or hostname (hostnames default to HTTPS).
- Resolves DNS and displays publicly routable IP addresses.
- Measures TCP connection time.
- Sends an HTTP HEAD request and reports the status, response time and selected headers.
- Presents results in a lightweight browser interface.
- Uses Go's standard library; no third-party Go dependencies.

## Tech stack

- **Backend:** Go, `net/http`, `net`, `net/url`, `context`
- **Frontend:** HTML, CSS and vanilla JavaScript
- **API:** JSON over HTTP

## Run locally

Requires Go 1.22 or later.

```bash
git clone https://github.com/Iris3014/GoTrace.git
cd GoTrace
go run ./cmd/server
```

Open **http://127.0.0.1:8080** in your browser.

Stop the server with `Ctrl+C`.

## API

Send a POST request to `/api/analyze`:

```bash
curl -X POST http://127.0.0.1:8080/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

The response includes the normalized target, hostname, scheme, port, resolved IP addresses, DNS time, TCP connection result and HTTP response details.

## Safety and limitations

- The server binds to `127.0.0.1`, so it is intended for local use.
- Only HTTP and HTTPS are supported, on their standard ports (80 and 443).
- Private, loopback, link-local, multicast and selected special-purpose IP ranges are rejected.
- HTTP connections are pinned to an IP address resolved and checked by GoTrace; redirects are not followed.
- Each analysis has timeouts. Use this tool only with public websites you are authorized to inspect.
- HTTP timing is based on a HEAD request. Some servers may not support HEAD or may return a different response to GET.
- Results reflect the network path from the machine running GoTrace; they are not a measurement from the target server's network.

## Project structure

```text
GoTrace/
├── cmd/server/          # Application entry point
├── internal/analyzer/   # URL, DNS, TCP and HTTP analysis
├── internal/handlers/   # JSON API handler
├── web/static/          # Browser interface
└── docs/images/         # Project diagrams and visuals
```

## License

See [LICENSE](LICENSE).
