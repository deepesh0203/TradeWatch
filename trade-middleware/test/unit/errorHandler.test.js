const { errorHandler } = require('../../middlewares/errorHandler');

describe('errorHandler middleware', () => {
  it('should log the error and send a response with status and error details', () => {
    const err = {
      message: 'Test error',
      response: { status: 400, data: 'Bad Request' }
    };
    const req = {};
    const res = {
      status: jasmine.createSpy('status').and.callFake(function(code) {
        this.statusCode = code;
        return this;
      }),
      json: jasmine.createSpy('json')
    };
    const next = jasmine.createSpy('next');

    spyOn(console, 'error');

    errorHandler(err, req, res, next);

    expect(console.error).toHaveBeenCalledWith('❌ Error:', 'Test error');
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Test error',
      details: 'Bad Request'
    });
  });

  it('should default to status 500 and generic details if err.response is missing', () => {
    const err = { message: 'Unknown error' };
    const req = {};
    const res = {
      status: jasmine.createSpy('status').and.callFake(function(code) {
        this.statusCode = code;
        return this;
      }),
      json: jasmine.createSpy('json')
    };
    const next = jasmine.createSpy('next');

    spyOn(console, 'error');

    errorHandler(err, req, res, next);

    expect(console.error).toHaveBeenCalledWith('❌ Error:', 'Unknown error');
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unknown error',
      details: 'Unexpected error in Node middleware'
    });
  });
});
