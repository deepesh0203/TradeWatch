import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PreferenceService {
  private readonly preferenceUpdated = new Subject<void>();

  preferenceUpdated$ = this.preferenceUpdated.asObservable();

  notifyPreferenceUpdate() {
    this.preferenceUpdated.next();
  }
}
