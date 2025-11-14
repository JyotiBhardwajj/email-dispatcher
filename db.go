package main

import (
    "context"
    "log"
    "time"

    "go.mongodb.org/mongo-driver/mongo"
    "go.mongodb.org/mongo-driver/mongo/options"
)

var DB *mongo.Database

func ConnectDB(uri, dbName string) {
    ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()
    clientOpts := options.Client().ApplyURI(uri)
    client, err := mongo.Connect(ctx, clientOpts)
    if err != nil {
        log.Fatal("mongo connect:", err)
    }
    if err := client.Ping(ctx, nil); err != nil {
        log.Fatal("mongo ping:", err)
    }
    DB = client.Database(dbName)
    log.Println("MongoDB connected")
}
