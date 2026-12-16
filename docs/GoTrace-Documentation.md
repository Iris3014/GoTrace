# GoTrace Documentation

## Overview

GoTrace is a browser-based network diagnostics tool backed by a Go HTTP server. Enter a hostname or URL to check how the machine running GoTrace reaches that website.

The browser is only the interface. DNS, TCP and HTTP checks run on the machine hosting the GoTrace server.

## How an analysis works

1. **URL validation:** GoTrace accepts HTTP and HTTPS. If no scheme is supplied, it assumes HTTPS.
2. **DNS lookup:** The hostname is resolved to IP addresses.
3. **TCP connection:** GoTrace attempts to connect to the selected public IP on port 443 (HTTPS) or 80 (HTTP).
4. **HTTP request:** If TCP connects, GoTrace sends an HTTP `HEAD` request and records the response.
5. **Results:** The API returns JSON for the browser to explain.

## Understanding the results

| Result | Meaning |
| --- | --- |
| DNS lookup (ms) | Time spent resolving a hostname to IP addresses. A literal IP address does not need DNS lookup. |
| TCP connection (ms) | Time needed to open a TCP connection to the selected IP and port. |
| HTTP response (ms) | Time until response headers arrive after the HTTP HEAD request. This is not full webpage download time. |
| IP addresses | Publicly routable IP addresses returned by DNS and accepted by the analyzer's address filter. |
| HTTP status | The status code returned by the website. 2xx generally means success, 3xx redirect, 4xx request issue, and 5xx server issue. |

The three timings describe separate stages. They are not a complete page-load measurement and can vary with DNS caching, routing, server load, TLS negotiation and network conditions.

## Restrictions and safety

- Only HTTP and HTTPS URLs are accepted.
- HTTPS uses port 443; HTTP uses port 80. Custom ports are rejected.
- URLs containing credentials are rejected.
- Private, loopback, link-local, multicast, unspecified and selected special-use IP ranges are filtered.
- The HTTP transport connects to the validated IP address and does not follow redirects.
- Connection and HTTP operations use timeouts.

These checks reduce the risk of requests reaching local or private network resources. They are not a substitute for a security review before exposing the service publicly.

Use GoTrace only with websites and systems you own or are authorized to check. Avoid repeated high-volume checks.

## Run locally

Requirements: Go installed and network access to the public website being checked.

```powershell
git clone https://github.com/Iris3014/GoTrace.git
cd GoTrace
go test ./...
go run ./cmd/server
```

Open **http://localhost:8080** in your browser. Stop the server with Ctrl+C.

## Project structure

- `cmd/server` — starts the Go HTTP server.
- `internal/analyzer` — validates targets and performs DNS, TCP and HTTP checks.
- `internal/handlers` — handles API requests.
- `web/static` — browser HTML, CSS and JavaScript.

## Current scope

GoTrace is an educational diagnostics tool. It does not currently capture packets, run traceroute, scan ports, download complete webpages or measure browser rendering time. It uses an HTTP HEAD request to retrieve response headers.

## Technology

Go standard library (`net`, `net/url`, `net/http`, `context`, `crypto/tls`), HTML, CSS and browser JavaScript. No third-party API key is required.
