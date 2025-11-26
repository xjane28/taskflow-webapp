import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class HomeComponent implements OnInit {
  weatherData: any = null;
  weatherLoading = false;
  weatherError = '';
  selectedCity = 'Zagreb';
  weatherSource = '';
  availableCities = ['Zagreb', 'Split', 'Rijeka', 'Osijek', 'Zadar', 'Slavonski Brod', 'Pula', 'Karlovac', 'Sisak', 'Dubrovnik'];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadWeatherData();
  }

  loadWeatherData(city?: string) {
    this.weatherLoading = true;
    this.weatherError = '';
    this.weatherSource = '';
    
    const cityParam = city || this.selectedCity;
    const url = cityParam ? `http://localhost:3001/api/weather?city=${encodeURIComponent(cityParam)}` : 'http://localhost:3001/api/weather';
    
    this.http.get(url).subscribe({
      next: (response: any) => {
        this.weatherData = response.data;
        this.weatherSource = response.source || 'unknown';
        this.weatherLoading = false;
        console.log('Weather API Response:', response);
      },
      error: (error) => {
        console.error('Error loading weather data:', error);
        this.weatherError = error.error?.message || 'Greška pri učitavanju vremenske prognoze';
        this.weatherLoading = false;
      }
    });
  }

  onCityChange(city: string) {
    this.selectedCity = city;
    this.loadWeatherData(city);
  }
}
