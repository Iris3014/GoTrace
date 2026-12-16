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

document.querySelectorAll(".example").forEach((example) => {
  example.addEventListener("click", () => {
    input.value = example.dataset.target;
    input.focus();
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const url = input.value.trim();
  if (!url) {
    setStatus("Add a website address and we'll take a look.", "error");
    return;
  }

  button.disabled = true;
  button.textContent = "Taking a look…";
  results.classList.add("hidden");
  setStatus("First finding the address, then checking whether we can connect…");

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "We couldn't complete that check.");

    setText("dns-time", data.dns_ms ? data.dns_ms.toFixed(2) + " ms" : "N/A");
    setText("dns-detail", data.ip_addresses.length + " IP address(es) found");
    setText("tcp-time", data.tcp_connected ? data.tcp_ms.toFixed(2) + " ms" : "Didn't connect");
    setText("tcp-detail", data.tcp_connected ? "Connection opened successfully" : (data.tcp_error || "Connection failed"));
    setText("http-time", data.http_status ? data.http_ms.toFixed(2) + " ms" : "N/A");
    setText("http-detail", data.http_status ? "A response came back" : "No HTTP response");
    setText("target-value", data.target);
    setText("hostname-value", data.hostname);
    setText("protocol-value", data.scheme.toUpperCase() + " / " + data.port);
    setText("ip-value", data.ip_addresses.join(", "));
    setText("http-status", data.http_status ? String(data.http_status) : "No response");
    setText("server-value", data.server || "Not provided");
    setText("content-type-value", data.content_type || "Not provided");
    setText("result-time", new Date(data.analyzed_at).toLocaleString());

    const note = data.tcp_error || (data.http_status ? "That's the snapshot from this machine at this moment. Network conditions can change, so another check may look a little different." : "We found the address, but couldn't open a TCP connection. The site may be unavailable or may be blocking this kind of request.");
    setText("analysis-note", note);
    results.classList.remove("hidden");
    setStatus("All done. Here's what the connection looked like.", "success");
  } catch (error) {
    setStatus(error.message || "Something got in the way of the analysis. Please try again.", "error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Take a look <span aria-hidden="true">→</span>';
  }
});
