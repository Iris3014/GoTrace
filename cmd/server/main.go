package main

import (
	"log"
	"net/http"
	"time"

	"github.com/Iris3014/GoTrace/internal/handlers"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/analyze", handlers.Analyze)
	mux.Handle("/", http.FileServer(http.Dir("./web/static")))

	server := &http.Server{
		Addr:              "127.0.0.1:8080",
		Handler:           securityHeaders(mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Println("GoTrace is running at http://127.0.0.1:8080")
	log.Println("Press Ctrl+C to stop.")

	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("Content-Security-Policy", "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data:")
		next.ServeHTTP(w, r)
	})
}
