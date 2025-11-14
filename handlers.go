package main

import (
    "context"
    "encoding/json"
    "fmt"
    "log"
    "net/http"
    "net/smtp"
    "time"

    "github.com/gorilla/mux"
    "go.mongodb.org/mongo-driver/bson"
    "go.mongodb.org/mongo-driver/bson/primitive"
)

// Queue for background email sending
var sendQueue = make(chan primitive.ObjectID, 100)

// -------------------- Campaign Handlers --------------------

func CreateCampaign(w http.ResponseWriter, r *http.Request) {
    var c Campaign
    if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
        http.Error(w, err.Error(), http.StatusBadRequest)
        return
    }

    c.CreatedAt = time.Now().Unix()
    c.Status = "Draft"

    coll := DB.Collection("campaigns")
    res, err := coll.InsertOne(context.Background(), c)
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }

    // Return with string _id instead of ObjectID
    insertedID := res.InsertedID.(primitive.ObjectID)
    c.ID = insertedID
    response := bson.M{
        "_id":       insertedID.Hex(),
        "title":     c.Title,
        "subject":   c.Subject,
        "body":      c.Body,
        "status":    c.Status,
        "createdAt": c.CreatedAt,
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(response)
}

func ListCampaigns(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")

    coll := DB.Collection("campaigns")
    cursor, err := coll.Find(context.Background(), bson.M{})
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    defer cursor.Close(context.Background())

    var raw []bson.M
    if err := cursor.All(context.Background(), &raw); err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }

    // Convert ObjectIDs to string
    for _, doc := range raw {
        if oid, ok := doc["_id"].(primitive.ObjectID); ok {
            doc["_id"] = oid.Hex()
        }
    }

    json.NewEncoder(w).Encode(raw)
}

func CampaignDetails(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    id, err := primitive.ObjectIDFromHex(vars["id"])
    if err != nil {
        http.Error(w, "invalid id", http.StatusBadRequest)
        return
    }

    coll := DB.Collection("campaigns")
    var c Campaign
    if err := coll.FindOne(context.Background(), bson.M{"_id": id}).Decode(&c); err != nil {
        http.Error(w, "campaign not found", http.StatusNotFound)
        return
    }

    response := bson.M{
        "_id":       c.ID.Hex(),
        "title":     c.Title,
        "subject":   c.Subject,
        "body":      c.Body,
        "status":    c.Status,
        "createdAt": c.CreatedAt,
    }

    json.NewEncoder(w).Encode(response)
}

func SendCampaign(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    id, err := primitive.ObjectIDFromHex(vars["id"])
    if err != nil {
        http.Error(w, "invalid id", http.StatusBadRequest)
        return
    }

    // Push to background send queue
    select {
    case sendQueue <- id:
        json.NewEncoder(w).Encode(map[string]string{"status": "queued"})
    default:
        http.Error(w, "send queue full", http.StatusServiceUnavailable)
    }
}

// -------------------- Subscriber Handlers --------------------

func AddSubscriber(w http.ResponseWriter, r *http.Request) {
    var s Subscriber
    if err := json.NewDecoder(r.Body).Decode(&s); err != nil {
        http.Error(w, err.Error(), http.StatusBadRequest)
        return
    }

    s.ID = primitive.NewObjectID()
    s.CreatedAt = time.Now().Unix()
    s.Subscribed = true

    coll := DB.Collection("subscribers")
    _, err := coll.InsertOne(context.Background(), s)
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }

    response := bson.M{
        "_id":       s.ID.Hex(),
        "name":      s.Name,
        "email":     s.Email,
        "subscribed": s.Subscribed,
    }

    json.NewEncoder(w).Encode(response)
}

func ListSubscribers(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")

    coll := DB.Collection("subscribers")
    cursor, err := coll.Find(context.Background(), bson.M{"subscribed": true})
    if err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    defer cursor.Close(context.Background())

    var raw []bson.M
    if err := cursor.All(context.Background(), &raw); err != nil {
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }

    // Convert ObjectIDs to strings
    for _, doc := range raw {
        if oid, ok := doc["_id"].(primitive.ObjectID); ok {
            doc["_id"] = oid.Hex()
        }
    }

    json.NewEncoder(w).Encode(raw)
}

// -------------------- Background Worker --------------------

func startSenderWorker() {
    for id := range sendQueue {
        go func(campaignID primitive.ObjectID) {
            coll := DB.Collection("campaigns")
            var c Campaign
            if err := coll.FindOne(context.Background(), bson.M{"_id": campaignID}).Decode(&c); err != nil {
                log.Println("❌ Campaign fetch error:", err)
                return
            }

            // Fetch all subscribers
            sColl := DB.Collection("subscribers")
            cursor, _ := sColl.Find(context.Background(), bson.M{"subscribed": true})
            var subs []Subscriber
            cursor.All(context.Background(), &subs)
            total := len(subs)

            smtpHost := "localhost"
            smtpPort := "1025"
            from := "noreply@company.com"

            for _, sub := range subs {
                subject := c.Subject
                body := fmt.Sprintf(`
                    <h3>Hello %s,</h3>
                    <p>%s</p>
                    <p>Regards,<br><b>Marketing Team</b></p>
                `, sub.Name, c.Body)

                msg := []byte(fmt.Sprintf(
                    "To: %s\r\nSubject: %s\r\nMIME-version: 1.0;\r\nContent-Type: text/html; charset=\"UTF-8\";\r\n\r\n%s",
                    sub.Email, subject, body,
                ))
                addr := smtpHost + ":" + smtpPort

                if err := smtp.SendMail(addr, nil, from, []string{sub.Email}, msg); err != nil {
                    log.Printf("⚠️ Failed to send to %s: %v\n", sub.Email, err)
                } else {
                    log.Printf("✅ Sent '%s' to %s\n", c.Title, sub.Email)
                }

                time.Sleep(200 * time.Millisecond)
            }

            _, err := coll.UpdateOne(context.Background(),
                bson.M{"_id": campaignID},
                bson.M{"$set": bson.M{
                    "status":      "Sent",
                    "sentCount":   total,
                    "totalTarget": total,
                }},
            )
            if err != nil {
                log.Println("⚠️ Error updating campaign status:", err)
            }

            log.Printf("📤 Campaign '%s' completed. Total: %d emails sent.\n", c.Title, total)
        }(id)
    }
}
