import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  constructor() { }

  getResponse(message: string): Observable<string> {
    const lowerCaseMessage = message.toLowerCase();
    let response = "I'm sorry, I don't understand. Can you please rephrase?";

    if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
      response = 'Hello there! How can I help you today?';
    } else if (lowerCaseMessage.includes('how are you')) {
      response = 'I am just a bot, but I am doing great! Thanks for asking.';
    } else if (lowerCaseMessage.includes('help')) {
      response = 'I can help you with information about our services. What do you need to know?';
    } else if (lowerCaseMessage.includes('bye')) {
      response = 'Goodbye! Have a great day.';
    }

    return of(response).pipe(delay(500));
  }
}