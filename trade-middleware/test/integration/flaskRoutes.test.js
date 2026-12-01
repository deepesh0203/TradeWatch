const express = require('express');
const flaskController = require('../../controllers/flaskController');
const flaskRoutes = require('../../routes/flaskRoutes');

describe('flaskRoutes', () => {
  let app, request;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/', flaskRoutes);
    request = require('supertest')(app);
  });

  it('POST /recommend should return recommendations from controller', (done) => {
    const mockData = { foo: 'bar' };
    const mockResult = { result: 'ok' };
    spyOn(flaskController, 'recommend').and.returnValue(Promise.resolve(mockResult));
    request.post('/recommend').send(mockData).end((err, res) => {
      expect(flaskController.recommend).toHaveBeenCalledWith(mockData);
      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockResult);
      done();
    });
  });

  it('POST /recommend should handle errors and return error response', (done) => {
    const mockData = { foo: 'bar' };
    const error = new Error('Bad request');
    error.status = 400;
  spyOn(flaskController, 'recommend').and.callFake(() => Promise.reject(error));
    request.post('/recommend').send(mockData).end((err, res) => {
      try {
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: 'Bad request' });
        done();
      } catch (e) {
        done.fail(e);
      }
    });
  });

    it('POST /recommend should handle errors without status and return 500', (done) => {
      const mockData = { foo: 'bar' };
      const error = new Error('Internal error');
      // No error.status set
      spyOn(flaskController, 'recommend').and.callFake(() => Promise.reject(error));
      request.post('/recommend').send(mockData).end((err, res) => {
        try {
          expect(res.status).toBe(500);
          expect(res.body).toEqual({ error: 'Internal error' });
          done();
        } catch (e) {
          done.fail(e);
        }
      });
    });
});
