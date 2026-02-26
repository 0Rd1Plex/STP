import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { FormsModule } from '@angular/forms'; // ОБЯЗАТЕЛЬНО

// Material импорты
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-home',
  standalone: true,
  // ВАЖНО: RouterLink и CommonModule должны быть здесь!
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  // 1. Объявляем сервис (свойство api)
  public api = inject(ApiService);

  showFloorForm = false;

  // 2. Создаем вычисляемые свойства (сигналы)
  // Важно: в HTML мы будем вызывать их как функции: totalSystems()
  totalSystems = computed(() => this.api.rooms().length);

  errorsCount = computed(() =>
    this.api.rooms().filter(r => r.status === 'Ошибка' || r.status === 'Внимание').length
  );

  onAddFloor(formValue: { title: string, level: string }) {
    const newFloor = {
      title: formValue.title,
      level: Number(formValue.level)
    };

    this.api.addFloor(newFloor).subscribe({
      next: () => {
        console.log('Этаж добавлен!');
        // Можно добавить уведомление или очистить форму
      },
      error: (err) => console.error('Ошибка при создании этажа:', err)
    });
  }

  ngOnInit() {
    // Используем тот метод, который мы написали в ApiService
    this.api.fetchData();
  }


}
