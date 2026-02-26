export type RoomStatus = 'В норме' | 'Внимание' | 'Что-то не так';

export interface Room {
  id: number;
  title: string;
  status: string;
  floorId: number; // Раньше было floor, теперь floorId
}
