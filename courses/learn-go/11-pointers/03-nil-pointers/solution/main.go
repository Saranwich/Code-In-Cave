package main

import "strings"

func removeProfanity(message *string) {
	if message == nil {
		return
	}
	*message = strings.ReplaceAll(*message, "dang", "****")
}
