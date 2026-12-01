const springController = require('../../controllers/springController');
const springService = require('../../services/springService');

describe('springController', () => {
  let req, res, next;

  beforeEach(() => {
    req = { query: {}, body: {}, params: {} };
    res = { json: jasmine.createSpy('json'), status: jasmine.createSpy('status').and.callFake(function(code) { this.statusCode = code; return this; }) };
    next = jasmine.createSpy('next');
  });

  describe('getUsers', () => {
    it('should call springService.getUsersByEmail and return users', async () => {
      req.query.email = 'test@example.com';
      const users = [{ id: 1, email: 'test@example.com' }];
      spyOn(springService, 'getUsersByEmail').and.returnValue(Promise.resolve(users));
      await springController.getUsers(req, res, next);
      expect(springService.getUsersByEmail).toHaveBeenCalledWith('test@example.com');
      expect(res.json).toHaveBeenCalledWith(users);
    });
    it('should call next with error if service throws', async () => {
      const error = new Error('fail');
      spyOn(springService, 'getUsersByEmail').and.returnValue(Promise.reject(error));
      await springController.getUsers(req, res, next);
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('register', () => {
    it('should call springService.registerClient and return output', async () => {
      req.body = { email: 'a@b.com' };
      const out = { id: 2 };
      spyOn(springService, 'registerClient').and.returnValue(Promise.resolve(out));
      await springController.register(req, res, next);
      expect(springService.registerClient).toHaveBeenCalledWith(req.body);
      expect(res.json).toHaveBeenCalledWith(out);
    });
      it('should call next with error if service throws', async () => {
        const error = new Error('fail');
        spyOn(springService, 'registerClient').and.returnValue(Promise.reject(error));
        await springController.register(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('updateBalance', () => {
    it('should call springService.updateUserBalance and return updated', async () => {
      req.params.clientId = '123';
      req.body.amount = 100;
      const updated = { balance: 200 };
      spyOn(springService, 'updateUserBalance').and.returnValue(Promise.resolve(updated));
      await springController.updateBalance(req, res, next);
      expect(springService.updateUserBalance).toHaveBeenCalledWith('123', 100);
      expect(res.json).toHaveBeenCalledWith(updated);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '123';
        req.body.amount = 100;
        const error = new Error('fail');
        spyOn(springService, 'updateUserBalance').and.returnValue(Promise.reject(error));
        await springController.updateBalance(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });
  describe('signIn', () => {
    it('should call springService.signIn and return output', async () => {
      req.body = { email: 'a@b.com', password: 'pass' };
      const out = { token: 'abc' };
      spyOn(springService, 'signIn').and.returnValue(Promise.resolve(out));
      await springController.signIn(req, res, next);
      expect(springService.signIn).toHaveBeenCalledWith('a@b.com', 'pass');
      expect(res.json).toHaveBeenCalledWith(out);
    });
    it('should call next with error if service throws', async () => {
      const error = new Error('fail');
      spyOn(springService, 'signIn').and.returnValue(Promise.reject(error));
      await springController.signIn(req, res, next);
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('logout', () => {
    it('should call springService.logout and return output', async () => {
      req.body = { clientId: '1' };
      const out = { ok: true };
      spyOn(springService, 'logout').and.returnValue(Promise.resolve(out));
      await springController.logout(req, res, next);
      expect(springService.logout).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(out);
    });
    it('should call next with error if service throws', async () => {
      const error = new Error('fail');
      spyOn(springService, 'logout').and.returnValue(Promise.reject(error));
      await springController.logout(req, res, next);
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('getPreferences', () => {
    it('should call springService.getPreferences and return preferences', async () => {
      req.params.clientId = '1';
      const pref = { theme: 'dark' };
      spyOn(springService, 'getPreferences').and.returnValue(Promise.resolve(pref));
      await springController.getPreferences(req, res, next);
      expect(springService.getPreferences).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(pref);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getPreferences').and.returnValue(Promise.reject(error));
        await springController.getPreferences(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('savePreference', () => {
    it('should call springService.savePreference and return saved', async () => {
      req.body = { theme: 'light' };
      const saved = { ok: true };
      spyOn(springService, 'savePreference').and.returnValue(Promise.resolve(saved));
      await springController.savePreference(req, res, next);
      expect(springService.savePreference).toHaveBeenCalledWith(req.body);
      expect(res.json).toHaveBeenCalledWith(saved);
    });
      it('should call next with error if service throws', async () => {
        req.body = { theme: 'light' };
        const error = new Error('fail');
        spyOn(springService, 'savePreference').and.returnValue(Promise.reject(error));
        await springController.savePreference(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getPrices', () => {
    it('should call springService.getPrices and return prices', async () => {
      const prices = [1, 2, 3];
      spyOn(springService, 'getPrices').and.returnValue(Promise.resolve(prices));
      await springController.getPrices(req, res, next);
      expect(springService.getPrices).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(prices);
    });
      it('should call next with error if service throws', async () => {
        const error = new Error('fail');
        spyOn(springService, 'getPrices').and.returnValue(Promise.reject(error));
        await springController.getPrices(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('executeTrade', () => {
    it('should call springService.executeTrade and return trade', async () => {
      req.body = { foo: 'bar' };
      const trade = { id: 1 };
      spyOn(springService, 'executeTrade').and.returnValue(Promise.resolve(trade));
      await springController.executeTrade(req, res, next);
      expect(springService.executeTrade).toHaveBeenCalledWith(req.body);
      expect(res.json).toHaveBeenCalledWith(trade);
    });
      it('should call next with error if service throws', async () => {
        req.body = { foo: 'bar' };
        const error = new Error('fail');
        spyOn(springService, 'executeTrade').and.returnValue(Promise.reject(error));
        await springController.executeTrade(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('addToWatchlist', () => {
    it('should call springService.addToWatchlist and return output', async () => {
      req.body = { clientId: '1', instrumentId: '2' };
      const out = { ok: true };
      spyOn(springService, 'addToWatchlist').and.returnValue(Promise.resolve(out));
      await springController.addToWatchlist(req, res, next);
      expect(springService.addToWatchlist).toHaveBeenCalledWith('1', '2');
      expect(res.json).toHaveBeenCalledWith(out);
    });
      it('should call next with error if service throws', async () => {
        req.body = { clientId: '1', instrumentId: '2' };
        const error = new Error('fail');
        spyOn(springService, 'addToWatchlist').and.returnValue(Promise.reject(error));
        await springController.addToWatchlist(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getWatchlist', () => {
    it('should call springService.getWatchlist and return list', async () => {
      req.params.clientId = '1';
      const list = [1, 2];
      spyOn(springService, 'getWatchlist').and.returnValue(Promise.resolve(list));
      await springController.getWatchlist(req, res, next);
      expect(springService.getWatchlist).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(list);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getWatchlist').and.returnValue(Promise.reject(error));
        await springController.getWatchlist(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('removeFromWatchlist', () => {
    it('should call springService.removeFromWatchlist and return output', async () => {
      req.params = { clientId: '1', instrumentId: '2' };
      const out = { ok: true };
      spyOn(springService, 'removeFromWatchlist').and.returnValue(Promise.resolve(out));
      await springController.removeFromWatchlist(req, res, next);
      expect(springService.removeFromWatchlist).toHaveBeenCalledWith('1', '2');
      expect(res.json).toHaveBeenCalledWith(out);
    });
      it('should call next with error if service throws', async () => {
        req.params = { clientId: '1', instrumentId: '2' };
        const error = new Error('fail');
        spyOn(springService, 'removeFromWatchlist').and.returnValue(Promise.reject(error));
        await springController.removeFromWatchlist(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getOrders', () => {
    it('should call springService.getOrders and return orders', async () => {
      const orders = [1, 2];
      spyOn(springService, 'getOrders').and.returnValue(Promise.resolve(orders));
      await springController.getOrders(req, res, next);
      expect(springService.getOrders).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(orders);
    });
      it('should call next with error if service throws', async () => {
        const error = new Error('fail');
        spyOn(springService, 'getOrders').and.returnValue(Promise.reject(error));
        await springController.getOrders(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getOrdersByClientId', () => {
    it('should call springService.getOrdersByClientId and return orders', async () => {
      req.params.clientId = '1';
      const orders = [1, 2];
      spyOn(springService, 'getOrdersByClientId').and.returnValue(Promise.resolve(orders));
      await springController.getOrdersByClientId(req, res, next);
      expect(springService.getOrdersByClientId).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(orders);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getOrdersByClientId').and.returnValue(Promise.reject(error));
        await springController.getOrdersByClientId(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getHoldingsQuery', () => {
    it('should call springService.getHoldingsByQuery and return holdings', async () => {
      req.query.clientId = '1';
      const holdings = [1, 2];
      spyOn(springService, 'getHoldingsByQuery').and.returnValue(Promise.resolve(holdings));
      await springController.getHoldingsQuery(req, res, next);
      expect(springService.getHoldingsByQuery).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(holdings);
    });
      it('should call next with error if service throws', async () => {
        req.query.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getHoldingsByQuery').and.returnValue(Promise.reject(error));
        await springController.getHoldingsQuery(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getTrades', () => {
    it('should call springService.getTrades and return trades', async () => {
      const trades = [1, 2];
      spyOn(springService, 'getTrades').and.returnValue(Promise.resolve(trades));
      await springController.getTrades(req, res, next);
      expect(springService.getTrades).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(trades);
    });
      it('should call next with error if service throws', async () => {
        const error = new Error('fail');
        spyOn(springService, 'getTrades').and.returnValue(Promise.reject(error));
        await springController.getTrades(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('addTrade', () => {
    it('should call springService.addTrade and return trade', async () => {
      req.body = { foo: 'bar' };
      const trade = { id: 1 };
      spyOn(springService, 'addTrade').and.returnValue(Promise.resolve(trade));
      await springController.addTrade(req, res, next);
      expect(springService.addTrade).toHaveBeenCalledWith(req.body);
      expect(res.json).toHaveBeenCalledWith(trade);
    });
      it('should call next with error if service throws', async () => {
        req.body = { foo: 'bar' };
        const error = new Error('fail');
        spyOn(springService, 'addTrade').and.returnValue(Promise.reject(error));
        await springController.addTrade(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getPortfolioSummary', () => {
    it('should call springService.getPortfolioSummary and return summary', async () => {
      req.params.clientId = '1';
      const summary = { total: 100 };
      spyOn(springService, 'getPortfolioSummary').and.returnValue(Promise.resolve(summary));
      await springController.getPortfolioSummary(req, res, next);
      expect(springService.getPortfolioSummary).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(summary);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getPortfolioSummary').and.returnValue(Promise.reject(error));
        await springController.getPortfolioSummary(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getProfileStats', () => {
    it('should call springService.getProfileStats and return stats', async () => {
      req.params.clientId = '1';
      const stats = { score: 10 };
      spyOn(springService, 'getProfileStats').and.returnValue(Promise.resolve(stats));
      await springController.getProfileStats(req, res, next);
      expect(springService.getProfileStats).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(stats);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getProfileStats').and.returnValue(Promise.reject(error));
        await springController.getProfileStats(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('createPaypalPayment', () => {
    it('should call springService.createPaypalPayment and return output', async () => {
      req.query.amount = 10;
      const out = { paymentId: 'abc' };
      spyOn(springService, 'createPaypalPayment').and.returnValue(Promise.resolve(out));
      res.json = jasmine.createSpy('json');
      await springController.createPaypalPayment(req, res, next);
      expect(springService.createPaypalPayment).toHaveBeenCalledWith(10);
      expect(res.json).toHaveBeenCalledWith(out);
    });
      it('should call next with error if service throws', async () => {
        req.query.amount = 10;
        const error = new Error('fail');
        spyOn(springService, 'createPaypalPayment').and.returnValue(Promise.reject(error));
        res.json = jasmine.createSpy('json');
        await springController.createPaypalPayment(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('executePaypalPayment', () => {
    it('should call springService.executePaypalPayment and return output', async () => {
      req.query = { paymentId: 'p', PayerID: 'pid', clientId: 'cid' };
      const out = { ok: true };
      spyOn(springService, 'executePaypalPayment').and.returnValue(Promise.resolve(out));
      res.json = jasmine.createSpy('json');
      await springController.executePaypalPayment(req, res, next);
      expect(springService.executePaypalPayment).toHaveBeenCalledWith('p', 'pid', 'cid');
      expect(res.json).toHaveBeenCalledWith(out);
    });
      it('should call next with error if service throws', async () => {
        req.query = { paymentId: 'p', PayerID: 'pid', clientId: 'cid' };
        const error = new Error('fail');
        spyOn(springService, 'executePaypalPayment').and.returnValue(Promise.reject(error));
        res.json = jasmine.createSpy('json');
        await springController.executePaypalPayment(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('logActivity', () => {
    it('should call springService.logActivity and return 201', async () => {
      req.body = { foo: 'bar' };
      spyOn(springService, 'logActivity').and.returnValue(Promise.resolve());
      res.status = jasmine.createSpy('status').and.callFake(function(code) { this.statusCode = code; return this; });
      res.json = jasmine.createSpy('json');
      await springController.logActivity(req, res, next);
      expect(springService.logActivity).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ message: 'Activity logged' });
    });
      it('should call next with error if service throws', async () => {
        req.body = { foo: 'bar' };
        const error = new Error('fail');
        spyOn(springService, 'logActivity').and.returnValue(Promise.reject(error));
        res.status = jasmine.createSpy('status').and.callFake(function(code) { this.statusCode = code; return this; });
        res.json = jasmine.createSpy('json');
        await springController.logActivity(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

  describe('getClientActivities', () => {
    it('should call springService.getClientActivities and return activities', async () => {
      req.params.clientId = '1';
      const activities = [1, 2];
      spyOn(springService, 'getClientActivities').and.returnValue(Promise.resolve(activities));
      await springController.getClientActivities(req, res, next);
      expect(springService.getClientActivities).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(activities);
    });
      it('should call next with error if service throws', async () => {
        req.params.clientId = '1';
        const error = new Error('fail');
        spyOn(springService, 'getClientActivities').and.returnValue(Promise.reject(error));
        await springController.getClientActivities(req, res, next);
        expect(next).toHaveBeenCalledWith(error);
      });
  });

});
