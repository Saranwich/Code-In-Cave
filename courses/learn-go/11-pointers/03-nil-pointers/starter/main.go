package main

import "strings"

func removeProfanity(message *string) {
	*message = strings.ReplaceAll(*message, "dang", "****")
}
