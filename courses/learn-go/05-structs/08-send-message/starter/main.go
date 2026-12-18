package main

type Membership struct {
	Type             string
	MessageCharLimit int
}

type User struct {
	Name string
	// TODO: embed Membership here
}

// TODO: implement SendMessage(msg string, limit int) (string, bool) on User
