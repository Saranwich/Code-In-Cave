package main

func addEmailsToQueue(emails []string) chan string {
	// TODO: create a buffered channel sized to len(emails), send each email, and return it
	return make(chan string)
}
