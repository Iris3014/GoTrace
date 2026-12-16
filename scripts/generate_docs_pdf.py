from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "GoTrace-Documentation.pdf"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="Cover", parent=styles["Title"], fontSize=29, leading=34, textColor=colors.HexColor("#17384A"), alignment=TA_CENTER, spaceAfter=8))
styles.add(ParagraphStyle(name="Sub", parent=styles["Normal"], fontSize=11, leading=16, textColor=colors.HexColor("#53636D"), alignment=TA_CENTER, spaceAfter=12))
styles.add(ParagraphStyle(name="H1x", parent=styles["Heading1"], fontSize=17, leading=21, textColor=colors.HexColor("#17384A"), spaceBefore=10, spaceAfter=7))
styles.add(ParagraphStyle(name="Bodyx", parent=styles["BodyText"], fontSize=9, leading=13, textColor=colors.HexColor("#26343B"), spaceAfter=6))
styles.add(ParagraphStyle(name="Smallx", parent=styles["BodyText"], fontSize=7.7, leading=10, textColor=colors.HexColor("#52616A"), spaceAfter=3))
doc = SimpleDocTemplate(str(OUTPUT), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=17*mm, bottomMargin=17*mm)
story = [Spacer(1, 22*mm), Paragraph("GoTrace", styles["Cover"]), Paragraph("Network Route &amp; Latency Analyzer", styles["Sub"]), HRFlowable(width="55%", thickness=2, color=colors.HexColor("#58AFC2"), hAlign="CENTER"), Spacer(1, 12*mm), Paragraph("Project documentation", ParagraphStyle("center", parent=styles["Bodyx"], alignment=TA_CENTER, fontSize=12)), Paragraph("A browser interface backed by a Go network analysis service.", styles["Sub"]), Spacer(1, 10*mm)]
story += [Paragraph("What it does", styles["H1x"]), Paragraph("GoTrace checks DNS resolution, TCP connectivity and an HTTP response for a website address. The checks run on the machine hosting the GoTrace server, not necessarily on the device viewing the browser page.", styles["Bodyx"]), Paragraph("1. How an analysis works", styles["H1x"])]
rows = [["Stage", "What happens", "In plain language"], ["URL validation", "Normalize and validate the address.", "Check the address is supported."], ["DNS", "Resolve the hostname to IP addresses.", "Find the website's numerical address."], ["TCP", "Connect to the selected IP and port.", "Check whether a connection opens."], ["HTTP", "Send a HEAD request and read response headers.", "Ask the website for a response without downloading its page."]]
t = Table([[Paragraph(escape(str(c)), styles["Smallx"]) for c in row] for row in rows], colWidths=[27*mm, 70*mm, 63*mm], repeatRows=1)
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#17384A")),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.4,colors.HexColor("#D6DEE2")),("VALIGN",(0,0),(-1,-1),"TOP"),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#F3F6F7")]),("LEFTPADDING",(0,0),(-1,-1),6),("RIGHTPADDING",(0,0),(-1,-1),6),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [t, Paragraph("2. Understanding the results", styles["H1x"])]
metrics = [["Result", "Meaning"], ["DNS lookup (ms)", "Time spent resolving a hostname. If you enter an IP address directly, DNS may not be needed."], ["TCP connection (ms)", "Time needed to open a TCP connection to the selected IP and port."], ["HTTP response (ms)", "Time until response headers arrive after the HTTP HEAD request. It is not full page-load time."], ["IP addresses", "Publicly routable addresses returned by DNS and accepted by the analyzer's filter."], ["HTTP status", "2xx generally means success; 3xx means redirect; 4xx means request issue; 5xx means server issue."]]
t = Table([[Paragraph(escape(str(c)), styles["Smallx"]) for c in row] for row in metrics], colWidths=[39*mm, 121*mm], repeatRows=1)
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#27647A")),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.4,colors.HexColor("#D6DEE2")),("VALIGN",(0,0),(-1,-1),"TOP"),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#F3F6F7")]),("LEFTPADDING",(0,0),(-1,-1),6),("RIGHTPADDING",(0,0),(-1,-1),6),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
story += [t, Paragraph("These are separate stage timings, not a complete page-load measurement. Results vary with DNS caching, routing, server load, TLS negotiation and network conditions.", styles["Smallx"]), Paragraph("3. URL and network restrictions", styles["H1x"]), Paragraph("Only HTTP and HTTPS are accepted. If no scheme is supplied, HTTPS is assumed. HTTPS uses port 443 and HTTP uses port 80; custom ports and URLs containing credentials are rejected. Private, loopback, link-local, multicast, unspecified and selected special-use IP ranges are filtered. The HTTP transport connects to the validated IP and does not follow redirects.", styles["Bodyx"]), Paragraph("These safeguards reduce risk but are not a substitute for a security review before exposing the service publicly. Use GoTrace only with systems you own or are authorized to check. Avoid high-volume probing.", styles["Bodyx"]), PageBreak(), Paragraph("4. Run locally", styles["H1x"]), Paragraph("Requirements: Go installed and network access to the public website being checked.", styles["Bodyx"]), Paragraph("git clone https://github.com/Iris3014/GoTrace.git<br/>cd GoTrace<br/>go test ./...<br/>go run ./cmd/server", styles["Smallx"]), Paragraph("Then open http://localhost:8080. Stop the server with Ctrl+C.", styles["Bodyx"]), Paragraph("5. Project structure", styles["H1x"]), Paragraph("cmd/server — starts the Go HTTP server.<br/>internal/analyzer — validates targets and performs DNS, TCP and HTTP checks.<br/>internal/handlers — handles API requests.<br/>web/static — browser HTML, CSS and JavaScript.", styles["Bodyx"]), Paragraph("6. Current scope and limitations", styles["H1x"]), Paragraph("GoTrace is an educational diagnostics tool. It does not capture packets, run traceroute, scan ports, download full webpages or measure browser rendering time. It uses HTTP HEAD to retrieve response headers.", styles["Bodyx"]), Paragraph("7. Technology", styles["H1x"]), Paragraph("Go standard library (net, net/url, net/http, context, crypto/tls), HTML, CSS and browser JavaScript. No third-party API key is required.", styles["Bodyx"]), Spacer(1, 7*mm), HRFlowable(width="100%", thickness=.6, color=colors.HexColor("#D6DEE2")), Paragraph("GoTrace · Project documentation · github.com/Iris3014/GoTrace", styles["Smallx"])]

def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#71808A"))
    canvas.drawString(18*mm, 10*mm, "GoTrace · Network Route & Latency Analyzer")
    canvas.drawRightString(A4[0]-18*mm, 10*mm, f"Page {doc.page}")
    canvas.restoreState()

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(f"Created {OUTPUT}")
