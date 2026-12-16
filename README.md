# GoTrace

GoTrace is a browser-based network diagnostics tool with a Go backend. Enter a public website URL or hostname to inspect DNS resolution, TCP connectivity and HTTP response timing.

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

## API

Send a POST request to `/api/analyze`:

```bash
curl -X POST http://127.0.0.1:8080/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

## Safety and limitations

- The server binds to `127.0.0.1`, so it is intended for local use.
- Only HTTP and HTTPS are supported, on their standard ports (80 and 443).
- Private, loopback, link-local, multicast and selected special-purpose IP ranges are rejected.
- HTTP timing is based on a HEAD request, not a full webpage download.
- Results reflect the network path from the machine running GoTrace.

## Documentation

See **[GoTrace Project Documentation (PDF)](docs/GoTrace-Documentation.pdf)** for the architecture diagram, request flow, explanation of the measurements, setup instructions and limitations.

The editable source is [docs/GoTrace-Documentation.md](docs/GoTrace-Documentation.md).

## License

See [LICENSE](LICENSE).
