package main

import (
    "log"
    "net/http"

    "github.com/gorilla/handlers"
    "github.com/gorilla/mux"
)

func main() {
    // --- MongoDB Connection ---
    mongoURI := "mongodb://localhost:27017"
    ConnectDB(mongoURI, "mailchimp_clone")

    // --- Router setup ---
    r := mux.NewRouter()

    // --- API routes ---
    // Campaign routes
    r.HandleFunc("/api/campaigns", CreateCampaign).Methods("POST")
    r.HandleFunc("/api/campaigns", ListCampaigns).Methods("GET")
    r.HandleFunc("/api/campaigns/{id}", CampaignDetails).Methods("GET")
    r.HandleFunc("/api/campaigns/{id}/send", SendCampaign).Methods("POST")

    // Subscriber routes
    r.HandleFunc("/api/subscribers", AddSubscriber).Methods("POST")
    r.HandleFunc("/api/subscribers", ListSubscribers).Methods("GET")

    // CSV import route
    r.HandleFunc("/api/import-csv", ImportCSVHandler).Methods("POST")

    // ✅ Mailpit status route (backend check to avoid CORS issues)
    r.HandleFunc("/api/mailpit-status", func(w http.ResponseWriter, r *http.Request) {
        resp, err := http.Get("http://localhost:8025")
        if err != nil || resp.StatusCode != 200 {
            w.WriteHeader(http.StatusServiceUnavailable)
            w.Write([]byte("offline"))
            return
        }
        w.Write([]byte("online"))
    }).Methods("GET")

    // --- CORS setup (for frontend communication) ---
    headersOk := handlers.AllowedHeaders([]string{"X-Requested-With", "Content-Type", "Authorization"})
    originsOk := handlers.AllowedOrigins([]string{
        "http://localhost:3000", // React dev server
        "http://localhost:5000", // Built app served by Go
    })
    methodsOk := handlers.AllowedMethods([]string{"GET", "POST", "PUT", "DELETE", "OPTIONS"})

    // --- Start background email sender ---
    go startSenderWorker()

    // --- Serve React frontend (production build) ---
    // Serve static assets like CSS, JS, images
    r.PathPrefix("/static/").Handler(http.StripPrefix("/static/",
        http.FileServer(http.Dir("./client/build/static"))))

    // Catch-all: Serve index.html for all other routes (for React Router)
    r.PathPrefix("/").HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        http.ServeFile(w, r, "./client/build/index.html")
    })

    // --- Start the server ---
    log.Println("✅ MongoDB connected and server running at :5000")
    if err := http.ListenAndServe(":5000", handlers.CORS(headersOk, originsOk, methodsOk)(r)); err != nil {
        log.Fatal("❌ Server error:", err)
    }
}
