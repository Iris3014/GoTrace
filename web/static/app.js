const form = document.querySelector("#analyze-form");
const input = document.querySelector("#url-input");
const button = document.querySelector("#analyze-button");
const statusLine = document.querySelector("#status");
const results = document.querySelector("#results");

function setStatus(message, kind = "") {
  statusLine.textContent = message;
  statusLine.className = "status" + (kind ? " " + kind : "");
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const url = input.value.trim();
  if (!url) {
    setStatus("Enter a URL or hostname first.", "error");
    return;
  }

  button.disabled = true;
  button.textContent = "Analyzing…";
  results.classList.add("hidden");
  setStatus("Resolving DNS and checking connectivity…");

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Analysis failed.");

    setText("dns-time", data.dns_ms ? data.dns_ms.toFixed(2) + " ms" : "N/A");
    setText("dns-detail", data.ip_addresses.length + " public IP address(es)");
    setText("tcp-time", data.tcp_connected ? data.tcp_ms.toFixed(2) + " ms" : "Failed");
    setText("tcp-detail", data.tcp_connected ? "TCP connection established" : (data.tcp_error || "Connection failed"));
    setText("http-time", data.http_status ? data.http_ms.toFixed(2) + " ms" : "N/A");
    setText("http-detail", data.http_status ? "HTTP response received" : "HTTP check unavailable");
    setText("target-value", data.target);
    setText("hostname-value", data.hostname);
    setText("protocol-value", data.scheme.toUpperCase() + " / " + data.port);
    setText("ip-value", data.ip_addresses.join(", "));
    setText("http-status", data.http_status ? String(data.http_status) : "No response");
    setText("server-value", data.server || "Not provided");
    setText("content-type-value", data.content_type || "Not provided");
    setText("result-time", new Date(data.analyzed_at).toLocaleString());

    const note = data.tcp_error || (data.http_status ? "Analysis completed. Timings are measured from this machine and may vary with network conditions." : "DNS resolution completed, but a TCP connection could not be established.");
    setText("analysis-note", note);
    results.classList.remove("hidden");
    setStatus("Analysis completed.", "success");
  } catch (error) {
    setStatus(error.message || "Unable to analyze this target.", "error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Analyze <span aria-hidden="true">→</span>';
  }
});
