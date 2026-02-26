import { Injectable, signal, inject } from '@angular/core'; // Исправлено: всё это из @angular/core
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

// Описываем интерфейсы прямо тут, чтобы не было ошибок импорта
export interface Floor {
  id: number;
  title: string;
  level: number;
}

export interface Room {
  id: number;
  floorId: number;
  title: string;
  status: string;
  type: string;     // Добавь это
  category: string; // Добавь это
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ПРОВЕРЬ ЭТУ ССЫЛКУ!
  private baseUrl = 'https://200fcf78310aa39f.mokky.dev';

  rooms = signal<Room[]>([]);
  floors = signal<Floor[]>([]);

  fetchData(): void {
    this.http.get<Floor[]>(`${this.baseUrl}/floors`).subscribe((data: Floor[]) => {
      this.floors.set(data);
    });
    this.http.get<Room[]>(`${this.baseUrl}/rooms`).subscribe((data: Room[]) => {
      this.rooms.set(data);
    });
  }

  addFloor(floorData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/floors`, floorData).pipe(
      tap(() => this.fetchData())
    );
  }

  addRoom(roomData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/rooms`, roomData).pipe(
      // tap выполнит действие при успешном ответе, не прерывая поток
      tap(() => this.fetchData())
    );
  }

  updateRoom(id: number, roomData: any): Observable<any> {
  // Используем метод patch, чтобы обновить только измененные поля
  return this.http.patch(`${this.baseUrl}/rooms/${id}`, roomData).pipe(
    // tap обновит сигналы в сервисе сразу после успешного ответа сервера
    tap(() => this.fetchData())
  );
}

  deleteRoom(id: number): void {
    this.http.delete(`${this.baseUrl}/rooms/${id}`).subscribe({
      next: () => {
        this.rooms.update((prev: Room[]) => prev.filter((room: Room) => room.id !== id));
      },
      error: (err: any) => console.error('Ошибка удаления комнаты:', err)
    });
  }

  deleteFloor(id: number): void {
    this.http.delete(`${this.baseUrl}/floors/${id}`).subscribe({
      next: () => {
        // Указываем тип (prev: Floor[]) для TypeScript
        this.floors.update((prev: Floor[]) => prev.filter((f: Floor) => f.id !== id));
      },
      error: (err: any) => console.error('Ошибка удаления этажа:', err)
    });
  }
}
