package main

type Membership struct {
	Type             string
	MessageCharLimit int
}

type User struct {
	Name string
	Membership
}

func (u User) SendMessage(msg string, limit int) (string, bool) {
	if len(msg) <= u.MessageCharLimit && len(msg) <= limit {
		return msg, true
	}
	return "", false
}
