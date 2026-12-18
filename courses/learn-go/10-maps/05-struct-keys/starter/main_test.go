package main

import (
	"reflect"
	"testing"
)

func TestRecordHit(t *testing.T) {
	hits := make(map[pageVisit]int)

	recordHit(hits, "/home", "TH")
	recordHit(hits, "/home", "TH")
	recordHit(hits, "/home", "US")
	recordHit(hits, "/pricing", "TH")
	recordHit(hits, "/pricing", "JP")
	recordHit(hits, "/home", "TH")

	want := map[pageVisit]int{
		{path: "/home", country: "TH"}:    3,
		{path: "/home", country: "US"}:    1,
		{path: "/pricing", country: "TH"}: 1,
		{path: "/pricing", country: "JP"}: 1,
	}

	if !reflect.DeepEqual(hits, want) {
		t.Errorf("got %v, want %v", hits, want)
	}
}
