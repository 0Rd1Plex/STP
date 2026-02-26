import { Component, inject, computed, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-floor',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    RouterLink, MatDividerModule, MatProgressSpinnerModule, MatTooltipModule,
    MatDialogModule
  ],
  templateUrl: './floor.html',
  styleUrls: ['./floor.css']
})
export class FloorComponent {
  private route = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  public api = inject(ApiService);

  // Ссылка на шаблон.
  // static: false позволяет найти шаблон, даже если он внутри *ngIf
  @ViewChild('sensorDialog', { static: false }) sensorDialog!: TemplateRef<any>;

  private routeParams = toSignal(this.route.params);
  floorId = computed(() => Number(this.routeParams()?.['id']));

  currentFloor = computed(() => this.api.floors().find(f => f.id === this.floorId()));
  floorRooms = computed(() => this.api.rooms().filter(room => room.floorId === this.floorId()));

  deviceStates: { [key: string]: boolean } = {};
  activeSensor: { name: string, value: number, unit: string } = { name: '', value: 0, unit: '' };

  getDeviceList(typeString: string): string[] {
    if (!typeString) return [];
    return typeString.split(',').map(item => item.trim()).filter(item => item !== '');
  }

  getDeviceIcon(device: string): string {
    const icons: { [key: string]: string } = {
      'Свет': 'lightbulb', 'Шторы': 'blinds', 'Камера': 'videocam',
      'Датчик влажности': 'opacity', 'Датчик температуры': 'thermostat', 'Датчик': 'sensors'
    };
    return icons[device] || 'sensors';
  }

  toggleDevice(roomId: number, device: string) {
    const key = `${roomId}-${device}`;
    this.deviceStates[key] = !this.deviceStates[key];
  }

  isDeviceActive(roomId: number, device: string): boolean {
    return !!this.deviceStates[`${roomId}-${device}`];
  }

  getDeviceStatusText(roomId: number, device: string): string {
    const isActive = this.isDeviceActive(roomId, device);
    if (device === 'Свет') return isActive ? 'Свет включен' : 'Свет выключен';
    if (device === 'Шторы') return isActive ? 'Шторы открыты' : 'Шторы закрыты';
    if (device === 'Камера') return isActive ? 'Запись идет' : 'Камера выключена';
    return device;
  }

  openSensor(device: string) {
    // 1. Сначала готовим данные
    this.activeSensor = {
      name: device,
      unit: device.toLowerCase().includes('температуры') ? '°C' : '%',
      value: 0
    };
    this.generateRandomValue();

    // 2. Проверяем, захватил ли ViewChild шаблон
    if (!this.sensorDialog) {
      console.error('Ошибка: Шаблон диалога не найден в DOM!');
      return;
    }

    // 3. Открываем
    this.dialog.open(this.sensorDialog, {
      width: '350px',
      panelClass: 'custom-dialog-container'
    });
  }

  generateRandomValue() {
    if (this.activeSensor.name.toLowerCase().includes('температуры')) {
      this.activeSensor.value = Math.floor(Math.random() * (26 - 16 + 1)) + 16;
    } else {
      this.activeSensor.value = Math.floor(Math.random() * (70 - 30 + 1)) + 30;
    }
  }

  deleteRoom(id: number) {
    if(confirm('Удалить эту комнату?')) {
      this.api.deleteRoom(id);
    }
  }
}
