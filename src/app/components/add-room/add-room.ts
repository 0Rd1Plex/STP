import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-add-room',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './add-room.html',
  styleUrls: ['./add-room.css']
})
export class AddRoomComponent implements OnInit {
  public api = inject(ApiService);
  private router = inject(Router);

  deviceCategories = [
    { name: 'Освещение', devices: ['Свет', 'Шторы'] },
    { name: 'Безопасность', devices: ['Камера'] },
    { name: 'Датчики', devices: ['Датчик влажности', 'Датчик температуры'] }
  ];

  // Теперь это массив выбранных объектов категорий
  selectedCategories: any[] = [];

  // Геттер, который собирает все доступные устройства на основе выбранных категорий
  get availableDevices(): string[] {
    const allDevices: string[] = [];
    this.selectedCategories.forEach(cat => {
      allDevices.push(...cat.devices);
    });
    // Убираем дубликаты, если они вдруг есть
    return [...new Set(allDevices)];
  }

  ngOnInit() {
    if (this.api.floors().length === 0) {
      this.api.fetchData();
    }
  }

  onSave(formData: any) {
    const roomData = {
      title: formData.title,
      floorId: Number(formData.floorId),
      status: 'Работает',
      // Сохраняем названия всех выбранных категорий через запятую
      category: this.selectedCategories.map(c => c.name).join(', '),
      // Сохраняем все выбранные устройства через запятую
      type: Array.isArray(formData.type) ? formData.type.join(', ') : formData.type
    };

    this.api.addRoom(roomData).subscribe({
      next: () => {
        this.api.fetchData();
        this.router.navigate(['/floor', roomData.floorId]);
      },
      error: (err: any) => console.error('Ошибка:', err)
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
