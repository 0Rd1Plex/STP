import { FloorComponent } from './components/floor/floor';
import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { AddFloorComponent } from './components/add-floor/add-floor';
import { AddRoomComponent } from './components/add-room/add-room';
import { EditRoomComponent } from './components/edit-room/edit-room';


export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'floor/:id', component: FloorComponent }, // Универсальный путь
  { path: 'addFloor', component: AddFloorComponent },
  { path: 'addRoom', component: AddRoomComponent },
  { path: 'editRoom/:id', component: EditRoomComponent },
  { path: '**', redirectTo: '' }
];
