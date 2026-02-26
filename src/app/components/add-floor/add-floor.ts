import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-add-floor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './add-floor.html',
  styleUrls: ['./add-floor.css']
})
export class AddFloorComponent {
  public api = inject(ApiService);
  private router = inject(Router);

  onSave(formData: { title: string, level: string }) {
    // Формируем чистый объект этажа
    const floorData = {
      title: formData.title,
      level: Number(formData.level) // Превращаем в число, Mokky это любит
    };

    // POST запрос на https://d774fe2b8f07493b.mokky.dev/floors
    this.api.addFloor(floorData).subscribe({
      next: (res: any) => {
        // После создания Mokky вернет объект с id, например {id: 5, title: "...", level: 1}
        this.api.fetchData(); // Обновляем список в боковом меню
        this.router.navigate(['/floor', res.id]); // Летим на страницу нового этажа
      },
      error: (err: any) => {
        console.error('Ошибка при создании этажа:', err);
      }
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
