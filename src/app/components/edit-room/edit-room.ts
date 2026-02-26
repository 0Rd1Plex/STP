import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogTitle } from '@angular/material/dialog';

@Component({
  selector: 'app-edit-room',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './edit-room.html',
  styleUrl: './edit-room.css',
})
export class EditRoomComponent implements OnInit {
  public api = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Объект для связи с формой через ngModel
  roomData: any = {
    title: '',
    floorId: null,
    type: [] // Храним как массив для работы мультиселекта
  };

  roomId: number | null = null;

  deviceCategories = [
    { name: 'Освещение', devices: ['Свет', 'Шторы'] },
    { name: 'Безопасность', devices: ['Камера'] },
    { name: 'Датчики', devices: ['Датчик влажности', 'Датчик температуры'] }
  ];

  selectedCategories: any[] = [];

  get availableDevices(): string[] {
    const allDevices: string[] = [];
    this.selectedCategories.forEach(cat => {
      allDevices.push(...cat.devices);
    });
    return [...new Set(allDevices)];
  }

  ngOnInit() {
    this.roomId = Number(this.route.snapshot.paramMap.get('id'));

    // Сначала загружаем общие данные (этажи и т.д.)
    if (this.api.floors().length === 0) {
      this.api.fetchData();
    }

    // Находим комнату и заполняем форму
    this.loadRoomData();
  }

  loadRoomData() {
    const room = this.api.rooms().find(r => r.id === this.roomId);
    if (room) {
      // 1. Базовые поля
      this.roomData.title = room.title;
      this.roomData.floorId = room.floorId;

      // 2. Восстанавливаем выбранные категории (сравниваем по имени)
      const categoryNames = room.category ? room.category.split(', ') : [];
      this.selectedCategories = this.deviceCategories.filter(cat =>
        categoryNames.includes(cat.name)
      );

      // 3. Восстанавливаем устройства (превращаем строку из базы в массив для селекта)
      this.roomData.type = room.type ? room.type.split(', ') : [];
    } else {
      // Если данные еще не загружены из API, пробуем подождать (подписка на данные api)
      setTimeout(() => this.loadRoomData(), 500);
    }
  }

  onSave() {
    const finalData = {
      ...this.roomData,
      category: this.selectedCategories.map(c => c.name).join(', '),
      type: Array.isArray(this.roomData.type) ? this.roomData.type.join(', ') : this.roomData.type
    };

    // Используем PATCH для обновления существующей комнаты
    this.api.updateRoom(this.roomId!, finalData).subscribe({
      next: () => {
        this.api.fetchData();
        this.router.navigate(['/floor', finalData.floorId]);
      },
      error: (err: any) => console.error('Ошибка при сохранении:', err)
    });
  }

  cancel() {
    if (this.roomData.floorId) {
      this.router.navigate(['/floor', this.roomData.floorId]);
    } else {
      this.router.navigate(['/']);
    }
  }
}
