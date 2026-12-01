import { ChatbotService } from './chatbot.service';
import { TestBed,fakeAsync, tick } from '@angular/core/testing';

describe('ChatbotService', () => {
  let service: ChatbotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChatbotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should respond with greeting when message contains "hello"', fakeAsync(() => {
    let response: string | undefined;
    service.getResponse('Hello bot').subscribe(res => response = res);

    tick(500); // simulate delay
    expect(response).toBe('Hello there! How can I help you today?');
  }));

  it('should respond with greeting when message contains "hi"', fakeAsync(() => {
    let response: string | undefined;
    service.getResponse('hi there').subscribe(res => response = res);

    tick(500);
    expect(response).toBe('Hello there! How can I help you today?');
  }));

  it('should respond when message contains "how are you"', fakeAsync(() => {
    let response: string | undefined;
    service.getResponse('How are you?').subscribe(res => response = res);

    tick(500);
    expect(response).toBe('I am just a bot, but I am doing great! Thanks for asking.');
  }));

  it('should respond with help message when message contains "help"', fakeAsync(() => {
    let response: string | undefined;
    service.getResponse('Can you help me?').subscribe(res => response = res);

    tick(500);
    expect(response).toBe('I can help you with information about our services. What do you need to know?');
  }));

  it('should respond with goodbye message when message contains "bye"', fakeAsync(() => {
    let response: string | undefined;
    service.getResponse('bye now').subscribe(res => response = res);

    tick(500);
    expect(response).toBe('Goodbye! Have a great day.');
  }));

  it('should respond with default message when message is not recognized', fakeAsync(() => {
    let response: string | undefined;
    service.getResponse('random text').subscribe(res => response = res);

    tick(500);
    expect(response).toBe("I'm sorry, I don't understand. Can you please rephrase?");
  }));
});
