import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router'; // Добавили Router
import { FormsModule } from '@angular/forms';


// Material
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from './services/api';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    FormsModule,
    MatSidenavModule,
    MatListModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  public api = inject(ApiService);
  private router = inject(Router); // Теперь Router найден

  showFloorForm = false;

  ngOnInit() {
    this.api.fetchData();
  }

  // Метод для сохранения нового этажа
  onAddFloor(formValue: any) {
  // Отправляем POST на твой Mokky
  this.api.addFloor({
    title: formValue.title,
    level: this.api.floors().length + 1
  }).subscribe({
    next: () => {
      this.showFloorForm = false;
      this.api.fetchData(); // Сразу делаем GET, чтобы новый этаж появился в списке
    },
    error: (err) => console.error('Mokky error:', err)
  });
}
  // Метод закрытия формы
  cancel() {
    this.showFloorForm = false;
  }
}
