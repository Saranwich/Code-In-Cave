package main

type pageVisit struct {
	path    string
	country string
}

func recordHit(hits map[pageVisit]int, path, country string) {
	key := pageVisit{path: path, country: country}
	hits[key]++
}
