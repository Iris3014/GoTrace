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

function explainHTTPStatus(code) {
  if (!code) return "No website response was received. The server may be unavailable or may not accept this request.";
  if (code >= 200 && code < 300) return "The website received the request and replied successfully.";
  if (code >= 300 && code < 400) return "The website is pointing to another address. GoTrace does not follow redirects.";
  if (code >= 400 && code < 500) return "The website received the request, but it did not accept or allow it.";
  if (code >= 500) return "The website replied, but something went wrong on its side.";
  return "The website sent an HTTP response.";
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
    setStatus("Enter a website address first.", "error");
    return;
  }

  button.disabled = true;
  button.textContent = "Checking…";
  results.classList.add("hidden");
  setStatus("Checking the address and connection…");

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The check could not be completed.");

    setText("dns-time", data.dns_ms > 0 ? data.dns_ms.toFixed(2) + " ms" : "Instant");
    setText("dns-detail", data.ip_addresses.length + (data.ip_addresses.length === 1 ? " address found" : " addresses found"));
    setText("tcp-time", data.tcp_connected ? data.tcp_ms.toFixed(2) + " ms" : "Failed");
    setText("tcp-detail", data.tcp_connected ? "Server connection opened." : (data.tcp_error || "Could not open a connection."));
    setText("http-time", data.http_status ? data.http_ms.toFixed(2) + " ms" : "No reply");
    setText("http-detail", data.http_status ? "Website sent a response." : "No HTTP response received.");
    setText("target-value", data.target);
    setText("hostname-value", data.hostname);
    setText("protocol-value", data.scheme.toUpperCase() + " · Port " + data.port);
    setText("ip-value", data.ip_addresses.join(", "));
    setText("http-status", data.http_status ? data.http_status + " · " + (data.http_status >= 200 && data.http_status < 300 ? "Success" : data.http_status >= 300 && data.http_status < 400 ? "Redirect" : data.http_status >= 400 && data.http_status < 500 ? "Request issue" : data.http_status >= 500 ? "Server issue" : "Response") : "No response");
    setText("status-explanation", explainHTTPStatus(data.http_status));
    setText("result-time", new Date(data.analyzed_at).toLocaleString());

    const note = data.tcp_error || (data.http_status ? "These times are measured from your computer. They can change depending on your internet connection and the website." : "The address was found, but a website response wasn't received. A site can block this type of check even when it works in your browser.");
    setText("analysis-note", note);
    results.classList.remove("hidden");
    setStatus("Check complete.", "success");
  } catch (error) {
    setStatus(error.message || "Something went wrong. Please try again.", "error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Analyze <span aria-hidden="true">→</span>';
  }
});
