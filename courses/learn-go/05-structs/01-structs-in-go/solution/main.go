package main

type messageToSend struct {
	phoneNumber int
	message     string
}

func newMessage(phone int, msg string) messageToSend {
	return messageToSend{
		phoneNumber: phone,
		message:     msg,
	}
}
