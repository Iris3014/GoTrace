package analyzer

import (
 "context"
 "crypto/tls"
 "errors"
 "fmt"
 "net"
 "net/http"
 "net/url"
 "strings"
 "time"
)

type Result struct {
 Target string `json:"target"`
 Hostname string `json:"hostname"`
 Scheme string `json:"scheme"`
 Port string `json:"port"`
 IPAddresses []string `json:"ip_addresses"`
 SelectedIP string `json:"selected_ip"`
 DNSMillis float64 `json:"dns_ms"`
 TCPConnected bool `json:"tcp_connected"`
 TCPMillis float64 `json:"tcp_ms"`
 TCPError string `json:"tcp_error,omitempty"`
 HTTPStatus int `json:"http_status,omitempty"`
 HTTPMillis float64 `json:"http_ms,omitempty"`
 Server string `json:"server,omitempty"`
 ContentType string `json:"content_type,omitempty"`
 AnalyzedAt time.Time `json:"analyzed_at"`
}

func Analyze(ctx context.Context, rawTarget string) (*Result, error) {
 target, hostname, port, err := parseTarget(rawTarget); if err != nil { return nil, err }
 result := &Result{Target: target.String(), Hostname: hostname, Scheme: target.Scheme, Port: port, AnalyzedAt: time.Now().UTC()}
 var ips []net.IP; started := time.Now()
 if parsedIP := net.ParseIP(hostname); parsedIP != nil { ips = []net.IP{parsedIP} } else {
  ips, err = net.DefaultResolver.LookupIP(ctx, "ip", hostname); result.DNSMillis = elapsedMillis(started)
  if err != nil { return nil, fmt.Errorf("DNS lookup failed: %w", err) }
 }
 for _, ip := range ips { if isPublicIP(ip) { result.IPAddresses = append(result.IPAddresses, ip.String()) } }
 if len(result.IPAddresses) == 0 { return nil, errors.New("the hostname did not resolve to a publicly routable IP address") }
 result.SelectedIP = result.IPAddresses[0]; address := net.JoinHostPort(result.SelectedIP, port)
 started = time.Now(); conn, err := (&net.Dialer{Timeout: 3*time.Second}).DialContext(ctx, "tcp", address); result.TCPMillis = elapsedMillis(started)
 if err != nil { result.TCPError = err.Error(); return result, nil }; result.TCPConnected = true; _ = conn.Close()
 // Pin HTTP to the validated IP and do not follow redirects.
 transport := &http.Transport{Proxy:nil, DialContext:func(dialCtx context.Context, _, _ string)(net.Conn,error){ return (&net.Dialer{Timeout:3*time.Second}).DialContext(dialCtx,"tcp",address) }, TLSClientConfig:&tls.Config{MinVersion:tls.VersionTLS12}, DisableKeepAlives:true}
 defer transport.CloseIdleConnections()
 client := &http.Client{Transport:transport, Timeout:5*time.Second, CheckRedirect:func(_ *http.Request,_ []*http.Request)error{return http.ErrUseLastResponse}}
 request, err := http.NewRequestWithContext(ctx,http.MethodHead,target.String(),nil); if err != nil { return result,nil }; request.Header.Set("User-Agent","GoTrace/1.0")
 started = time.Now(); response, err := client.Do(request); result.HTTPMillis = elapsedMillis(started)
 if err != nil { result.TCPError = "TCP connected, but HTTP check failed: "+err.Error(); return result,nil }
 defer response.Body.Close(); result.HTTPStatus=response.StatusCode; result.Server=response.Header.Get("Server"); result.ContentType=response.Header.Get("Content-Type")
 return result,nil
}

func parseTarget(raw string)(*url.URL,string,string,error){
 raw=strings.TrimSpace(raw); if raw=="" { return nil,"","",errors.New("enter a URL or hostname") }
 if !strings.Contains(raw,"://"){raw="https://"+raw}; target,err:=url.Parse(raw); if err!=nil{return nil,"","",errors.New("enter a valid URL")}
 if target.Scheme!="http" && target.Scheme!="https"{return nil,"","",errors.New("only HTTP and HTTPS URLs are supported")}
 if target.Hostname()=="" || target.User!=nil{return nil,"","",errors.New("URL must contain a hostname and must not contain credentials")}
 target.Fragment=""; port:=target.Port(); if port==""{if target.Scheme=="https"{port="443"}else{port="80"}}
 if (target.Scheme=="https" && port!="443") || (target.Scheme=="http" && port!="80"){return nil,"","",errors.New("custom ports are disabled; GoTrace checks HTTPS 443 and HTTP 80 only")}
 hostname:=strings.TrimSuffix(strings.ToLower(target.Hostname()),"."); if net.ParseIP(hostname)!=nil && strings.Contains(hostname,":"){target.Host=net.JoinHostPort(hostname,port)}else{target.Host=hostname}
 return target,hostname,port,nil
}

func isPublicIP(ip net.IP)bool{
 if ip==nil || !ip.IsGlobalUnicast() || ip.IsPrivate() || ip.IsLoopback() || ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() || ip.IsMulticast() || ip.IsUnspecified(){return false}
 for _,cidr:=range []string{"100.64.0.0/10","198.18.0.0/15","192.0.2.0/24","198.51.100.0/24","203.0.113.0/24"}{_,network,_:=net.ParseCIDR(cidr);if network.Contains(ip){return false}}
 return true
}

func elapsedMillis(start time.Time)float64{return float64(time.Since(start).Microseconds())/1000}