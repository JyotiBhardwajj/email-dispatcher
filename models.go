package main

import "go.mongodb.org/mongo-driver/bson/primitive"

type Subscriber struct {
    ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
    Email     string             `bson:"email" json:"email"`
    Name      string             `bson:"name,omitempty" json:"name,omitempty"`
    Subscribed bool              `bson:"subscribed" json:"subscribed"`
    CreatedAt int64              `bson:"createdAt" json:"createdAt"`
}

type Campaign struct {
    ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
    Title       string             `bson:"title" json:"title"`
    Subject     string             `bson:"subject" json:"subject"`
    Body        string             `bson:"body" json:"body"`
    CreatedAt   int64              `bson:"createdAt" json:"createdAt"`
    SentCount   int                `bson:"sentCount" json:"sentCount"`
    Status      string             `bson:"status" json:"status"` // Draft, Sent
    TotalTarget int                `bson:"totalTarget" json:"totalTarget"`
}
