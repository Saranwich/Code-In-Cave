package main

import "testing"

func TestEmbeddedTruck(t *testing.T) {
	tests := []struct {
		name      string
		input     truck
		wantBrand string
		wantModel string
		wantLabel string
	}{
		{
			name:      "tacoma",
			input:     truck{bedSize: 6, car: car{brand: "Toyota", model: "Tacoma"}},
			wantBrand: "Toyota",
			wantModel: "Tacoma",
			wantLabel: "Toyota Tacoma",
		},
		{
			name:      "ranger",
			input:     truck{bedSize: 5, car: car{brand: "Ford", model: "Ranger"}},
			wantBrand: "Ford",
			wantModel: "Ranger",
			wantLabel: "Ford Ranger",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if tc.input.brand != tc.wantBrand {
				t.Errorf("t.brand: got %q, want %q", tc.input.brand, tc.wantBrand)
			}
			if tc.input.model != tc.wantModel {
				t.Errorf("t.model: got %q, want %q", tc.input.model, tc.wantModel)
			}
			if got := truckLabel(tc.input); got != tc.wantLabel {
				t.Errorf("truckLabel: got %q, want %q", got, tc.wantLabel)
			}
		})
	}
}
