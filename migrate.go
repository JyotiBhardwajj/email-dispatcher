package main

import (
    "context"
    "encoding/csv"
    "encoding/json"
    "log"
    "net/http"
    "os"
    "time"

    "go.mongodb.org/mongo-driver/bson/primitive"
)

// ImportCSVHandler handles importing subscribers from a CSV file
func ImportCSVHandler(w http.ResponseWriter, r *http.Request) {
    // Path to your CSV file (you can replace with upload logic if needed)
    filePath := "emails.csv"

    file, err := os.Open(filePath)
    if err != nil {
        log.Println("❌ Error opening CSV:", err)
        http.Error(w, "Failed to open CSV file", http.StatusInternalServerError)
        return
    }
    defer file.Close()

    reader := csv.NewReader(file)
    records, err := reader.ReadAll()
    if err != nil {
        log.Println("❌ Error reading CSV:", err)
        http.Error(w, "Failed to read CSV", http.StatusInternalServerError)
        return
    }

    if len(records) <= 1 {
        http.Error(w, "CSV has no data or missing header row", http.StatusBadRequest)
        return
    }

    coll := DB.Collection("subscribers")
    imported := 0

    // Skip header row (assuming first row has column names)
    for i, row := range records {
        if i == 0 {
            continue
        }

        if len(row) < 1 {
            continue // skip empty rows
        }

        email := row[0]
        name := ""
        if len(row) > 1 {
            name = row[1]
        }

        s := Subscriber{
            ID:         primitive.NewObjectID(),
            Email:      email,
            Name:       name,
            Subscribed: true,
            CreatedAt:  time.Now().Unix(),
        }

        _, err := coll.InsertOne(context.Background(), s)
        if err != nil {
            log.Printf("⚠️ Skipped %s: %v\n", email, err)
            continue
        }

        imported++
    }

    log.Printf("✅ Imported %d subscribers from %s\n", imported, filePath)

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "status":    "success",
        "imported":  imported,
        "fileUsed":  filePath,
        "timestamp": time.Now().Format(time.RFC3339),
    })
}
