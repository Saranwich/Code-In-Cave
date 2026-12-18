package main

import (
	"reflect"
	"testing"
)

func TestCreateMatrix(t *testing.T) {
	tests := []struct {
		name string
		rows int
		cols int
		want [][]int
	}{
		{
			name: "3x3 multiplication table",
			rows: 3,
			cols: 3,
			want: [][]int{
				{0, 0, 0},
				{0, 1, 2},
				{0, 2, 4},
			},
		},
		{
			name: "2x4 rectangular matrix",
			rows: 2,
			cols: 4,
			want: [][]int{
				{0, 0, 0, 0},
				{0, 1, 2, 3},
			},
		},
		{
			name: "1x1 matrix",
			rows: 1,
			cols: 1,
			want: [][]int{{0}},
		},
		{
			name: "0x0 empty matrix",
			rows: 0,
			cols: 0,
			want: [][]int{},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := createMatrix(tc.rows, tc.cols)
			if tc.rows == 0 {
				if len(got) != 0 {
					t.Fatalf("got %v, want empty matrix", got)
				}
				return
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}
