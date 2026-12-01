import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {
  private readonly activityUpdated = new Subject<void>();

  activityUpdated$ = this.activityUpdated.asObservable();

  notifyActivityUpdate() {
    this.activityUpdated.next();
  }
}
