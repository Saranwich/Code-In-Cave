package main

import "unicode/utf8"

func countBytesAndRunes(s string) (int, int) {
	return len(s), utf8.RuneCountInString(s)
}
