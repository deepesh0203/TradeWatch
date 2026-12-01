describe('springRoutes', () => {
const express = require('express');
const springController = require('../../controllers/springController');

describe('springRoutes', () => {
  let app, request, springRoutes;

  beforeEach(() => {
    spyOn(springController, 'getUsers').and.callFake((req, res, next) => {
      res.json([]);
    });
    spyOn(springController, 'register').and.callFake((req, res, next) => {
      res.json({ id: 1 });
    });
    spyOn(springController, 'updateBalance').and.callFake((req, res, next) => {
      res.json({ balance: 100 });
    });
    springRoutes = require('../../routes/springRoutes');
    app = express();
    app.use(express.json());
    app.use('/', springRoutes);
    request = require('supertest')(app);
  });


  it('POST /register should call springController.register', (done) => {
    request.post('/register').send({ email: 'a@b.com' }).end((err, res) => {
      expect(springController.register).toHaveBeenCalled();
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: 1 });
      done();
    });
  });

});
});
