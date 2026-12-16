package analyzer

import ("net";"testing")

func TestParseTarget(t *testing.T) {
 cases:=[]struct{input,scheme,host,port string; wantErr bool}{
  {"example.com","https","example.com","443",false},
  {"http://example.com/path","http","example.com","80",false},
  {"https://example.com:8443","","","",true},
  {"ftp://example.com","","","",true},
  {"https://user:pass@example.com","","","",true},
  {"","","","",true},
 }
 for _,tt:=range cases{got,host,port,err:=parseTarget(tt.input);if tt.wantErr{if err==nil{t.Errorf("parseTarget(%q) expected error",tt.input)};continue};if err!=nil{t.Fatalf("parseTarget(%q): %v",tt.input,err)};if got.Scheme!=tt.scheme||host!=tt.host||port!=tt.port{t.Errorf("unexpected parse result for %q",tt.input)}}
}

func TestIsPublicIP(t *testing.T){
 cases:=[]struct{ip string;want bool}{{"8.8.8.8",true},{"1.1.1.1",true},{"127.0.0.1",false},{"10.0.0.1",false},{"192.168.1.1",false},{"169.254.1.1",false},{"224.0.0.1",false},{"100.64.0.1",false}}
 for _,tt:=range cases{if got:=isPublicIP(net.ParseIP(tt.ip));got!=tt.want{t.Errorf("isPublicIP(%s)=%v, want %v",tt.ip,got,tt.want)}}
}