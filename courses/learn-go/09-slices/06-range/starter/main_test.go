package main

import "testing"

func TestIndexOfFirstBadWord(t *testing.T) {
	bad := []string{"dang", "heck", "shoot"}

	tests := []struct {
		name     string
		msg      []string
		badWords []string
		want     int
	}{
		{
			name:     "bad word in middle",
			msg:      []string{"oh", "no", "heck", "that", "broke"},
			badWords: bad,
			want:     2,
		},
		{
			name:     "multiple bad words returns first index",
			msg:      []string{"dang", "it", "shoot"},
			badWords: bad,
			want:     0,
		},
		{
			name:     "clean message returns -1",
			msg:      []string{"all", "tests", "passed"},
			badWords: bad,
			want:     -1,
		},
		{
			name:     "empty message",
			msg:      []string{},
			badWords: bad,
			want:     -1,
		},
		{
			name:     "empty bad words list",
			msg:      []string{"dang", "heck"},
			badWords: []string{},
			want:     -1,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := indexOfFirstBadWord(tc.msg, tc.badWords); got != tc.want {
				t.Errorf("got %d, want %d", got, tc.want)
			}
		})
	}
}
