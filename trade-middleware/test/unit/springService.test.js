describe('handleError (branch coverage)', () => {
  it('returns "Spring Boot error" if no error/message/statusText in data', () => {
    const err = { response: { status: 500, data: {}, headers: {} } };
    const result = realHandleError(err);
    expect(result.status).toBe(500);
    expect(result.message).toBe('Spring Boot error');
  });
  it('returns "Spring Boot error" if data is undefined and statusText is undefined', () => {
    const err = { response: { status: 500, headers: {} } };
    const result = realHandleError(err);
    expect(result.status).toBe(500);
    expect(result.message).toBe('Spring Boot error');
  });
  it('returns "Unknown server error" if no message property on error', () => {
    const err = {};
    const result = realHandleError(err);
    expect(result.status).toBe(500);
    expect(result.message).toBe('Unknown server error');
  });
  const { handleError: realHandleError } = require('../../services/springService');

  it('returns string data as message', () => {
    const err = { response: { status: 400, data: 'fail', statusText: 'Bad', headers: {} } };
    const result = realHandleError(err);
    expect(result.status).toBe(400);
    expect(result.message).toBe('fail');
  });
  it('returns error property from data object', () => {
    const err = { response: { status: 401, data: { error: 'err' }, statusText: 'Unauthorized', headers: {} } };
    const result = realHandleError(err);
    expect(result.status).toBe(401);
    expect(result.message).toBe('err');
  });
  it('returns message property from data object', () => {
    const err = { response: { status: 402, data: { message: 'msg' }, statusText: 'Payment Required', headers: {} } };
    const result = realHandleError(err);
    expect(result.status).toBe(402);
    expect(result.message).toBe('msg');
  });

    it('returns "Spring Boot error" if data properties and statusText are all falsy', () => {
      const err = { response: { status: 503, data: { error: '', message: undefined }, statusText: '', headers: {} } };
      const result = realHandleError(err);
      expect(result.status).toBe(503);
      expect(result.message).toBe('Spring Boot error');
    });
  it('returns statusText if no error/message in data', () => {
    const err = { response: { status: 403, data: {}, statusText: 'Forbidden', headers: {} } };
    const result = realHandleError(err);
    expect(result.status).toBe(403);
    expect(result.message).toBe('Forbidden');
  });
  it('returns fallback message if no response', () => {
    const err = { message: 'network fail' };
    const result = realHandleError(err);
    expect(result.status).toBe(500);
    expect(result.message).toBe('network fail');
  });
  it('returns unknown server error if no message', () => {
    const err = {};
    const result = realHandleError(err);
    expect(result.status).toBe(500);
    expect(result.message).toBe('Unknown server error');
  });
});
describe('springService error handling (users/auth)', () => {
  const errorWithResponse = (status, data, statusText = 'fail') => ({
    response: { status, data, headers: {}, statusText }
  });
  const errorNoResponse = (msg = 'fail') => ({ message: msg });

  const methodsToTest = [
    { name: 'signIn', type: 'post', args: ['a@b.com', 'pw'], url: /\/signin$/ },
    { name: 'logout', type: 'post', args: ['1'], url: /\/logout$/ },
    { name: 'registerClient', type: 'post', args: [{ email: 'a@b.com' }], url: /\/register$/ },
    { name: 'updateUserBalance', type: 'patch', args: ['1', 100], url: /\/users\/1\/balance$/ },
  ];

  methodsToTest.forEach(({ name, type, args, url }) => {
    it(`${name} throws handled error for axios error with response`, async () => {
      const error = errorWithResponse(400, { error: 'fail' });
      spyOn(axios, type).and.returnValue(Promise.reject(error));
      try {
        await springService[name](...args);
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(400);
        expect(e.message).toBe('fail');
      }
    });
    it(`${name} throws handled error for axios error without response`, async () => {
      const error = errorNoResponse('network fail');
      spyOn(axios, type).and.returnValue(Promise.reject(error));
      try {
        await springService[name](...args);
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(500);
        expect(e.message).toBe('network fail');
      }
    });
  });
});
describe('springService error handling (full coverage)', () => {
  const errorWithResponse = (status, data, statusText = 'fail') => ({
    response: { status, data, headers: {}, statusText }
  });
  const errorNoResponse = (msg = 'fail') => ({ message: msg });

  const methodsToTest = [
    { name: 'getPreferences', type: 'get', args: ['1'], url: /\/preferences\/1$/ },
    { name: 'savePreference', type: 'post', args: [{ theme: 'light' }], url: /\/preferences$/ },
    { name: 'getPrices', type: 'get', args: [], url: /\/trades\/prices$/ },
    { name: 'addToWatchlist', type: 'post', args: ['1', '2'], url: /\/trades\/watchlist$/ },
    { name: 'removeFromWatchlist', type: 'delete', args: ['1', '2'], url: /\/trades\/watchlist\/1\/2$/ },
    { name: 'getOrders', type: 'get', args: [], url: /\/orders$/ },
    { name: 'getOrdersByClientId', type: 'get', args: ['1'], url: /\/history\/orders\/1$/ },
    { name: 'getHoldingsByQuery', type: 'get', args: ['1'], url: /\/portfolio\/holdings\/1$/ },
    { name: 'getTrades', type: 'get', args: [], url: /\/trades$/ },
    { name: 'addTrade', type: 'post', args: [{ foo: 'bar' }], url: /\/trades\/trade$/ },
    { name: 'getPortfolioSummary', type: 'get', args: ['1'], url: /\/portfolio\/summary\/1$/ },
  ];

  methodsToTest.forEach(({ name, type, args, url }) => {
    it(`${name} throws handled error for axios error with response`, async () => {
      const error = errorWithResponse(400, { error: 'fail' });
      spyOn(axios, type).and.returnValue(Promise.reject(error));
      try {
        await springService[name](...args);
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(400);
        expect(e.message).toBe('fail');
      }
    });
    it(`${name} throws handled error for axios error without response`, async () => {
      const error = errorNoResponse('network fail');
      spyOn(axios, type).and.returnValue(Promise.reject(error));
      try {
        await springService[name](...args);
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(500);
        expect(e.message).toBe('network fail');
      }
    });
  });
});
  describe('logActivity', () => {
    it('should throw handled error for axios error with response', async () => {
      const error = { response: { status: 500, data: { error: 'fail' }, headers: {}, statusText: 'fail' } };
      spyOn(axios, 'post').and.returnValue(Promise.reject(error));
      try {
        await springService.logActivity({ foo: 'bar' });
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(500);
        expect(e.message).toBe('fail');
      }
    });
  });

  describe('getClientActivities', () => {
    it('should throw handled error for axios error with response', async () => {
      const error = { response: { status: 404, data: { error: 'not found' }, headers: {}, statusText: 'Not Found' } };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.getClientActivities('1');
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(404);
        expect(e.message).toBe('not found');
      }
    });
  });
  describe('getWatchlist', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getWatchlist('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/trades\/watchlist\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
    it('should throw handled error for axios error with response', async () => {
      const error = { response: { status: 404, data: { error: 'not found' }, headers: {}, statusText: 'Not Found' } };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.getWatchlist('1');
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(404);
        expect(e.message).toBe('not found');
      }
    });
  });

  describe('getPortfolioSummary', () => {
    it('should throw handled error for axios error with response', async () => {
      const error = { response: { status: 500, data: { error: 'fail' }, headers: {}, statusText: 'fail' } };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.getPortfolioSummary('1');
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(500);
        expect(e.message).toBe('fail');
      }
    });
  });

  describe('getProfileStats', () => {
    it('should throw handled error for axios error with response', async () => {
      const error = { response: { status: 400, data: { error: 'bad' }, headers: {}, statusText: 'bad' } };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.getProfileStats('1');
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(400);
        expect(e.message).toBe('bad');
      }
    });
  });

  describe('createPaypalPayment', () => {
    it('should throw the original error for axios error with response', async () => {
      const error = { response: { status: 403, data: { error: 'denied' }, headers: {}, statusText: 'denied' } };
      spyOn(axios, 'post').and.returnValue(Promise.reject(error));
      try {
        await springService.createPaypalPayment(10);
        fail('should throw');
      } catch (e) {
        expect(e).toBe(error);
      }
    });
  });

  describe('executePaypalPayment', () => {
    it('should throw the original error for axios error with response', async () => {
      const error = { response: { status: 401, data: { error: 'unauthorized' }, headers: {}, statusText: 'unauthorized' } };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.executePaypalPayment('p', 'pid', 'cid');
        fail('should throw');
      } catch (e) {
        expect(e).toBe(error);
      }
    });
  });
  describe('tryFallbackPost', () => {
    it('should use fallbackUrl if primary returns 404', async () => {
      const SPRING_BASE_URL = process.env.SPRING_BASE_URL || "http://localhost:8080/api";
      const primaryUrl = `${SPRING_BASE_URL}/trades/trade`;
      const fallbackUrl = `${SPRING_BASE_URL}/trade`;
      const axiosPost = spyOn(axios, 'post').and.callFake((url) => {
        if (url === primaryUrl) {
          const err = new Error('404');
          err.response = { status: 404 };
          return Promise.reject(err);
        }
        if (url === fallbackUrl) {
          return Promise.resolve({ data: { ok: true } });
        }
        return Promise.reject(new Error('unexpected url'));
      });
      const springServiceModule = require('../../services/springService');
      const result = await springServiceModule.executeTrade({ foo: 'bar' });
      expect(result).toEqual({ ok: true });
      expect(axiosPost).toHaveBeenCalledTimes(2);
    });
    it('should throw handled error if both fail', async () => {
      const err = new Error('fail');
      err.response = { status: 500, data: { error: 'fail' }, headers: {}, statusText: 'fail' };
      spyOn(axios, 'post').and.returnValue(Promise.reject(err));
      const springServiceModule = require('../../services/springService');
      try {
        await springServiceModule.executeTrade({ foo: 'bar' });
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(500);
        expect(e.message).toBe('fail');
      }
    });
  });
const springService = require('../../services/springService');
const axios = require('axios');

describe('springService', () => {
  describe('getUsersByEmail', () => {
    it('should call axios.get with correct params and return data', async () => {
      const mockData = [{ id: 1, email: 'a@b.com' }];
      spyOn(axios, 'get').and.returnValue(Promise.resolve({ data: mockData }));
      const result = await springService.getUsersByEmail('a@b.com');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/users$/), { params: { email: 'a@b.com' } });
      expect(result).toEqual(mockData);
    });
  });

  describe('registerClient', () => {
    it('should call axios.post with correct URL and data', async () => {
      const mockData = { email: 'a@b.com' };
      const mockResponse = { data: { id: 2 } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.registerClient(mockData);
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/register$/), mockData);
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('updateUserBalance', () => {
    it('should call axios.patch with correct URL and data', async () => {
      const mockResponse = { data: { balance: 100 } };
      spyOn(axios, 'patch').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.updateUserBalance('123', 100);
      expect(axios.patch).toHaveBeenCalledWith(jasmine.stringMatching(/\/users\/123\/balance$/), { amount: 100 });
      expect(result).toEqual(mockResponse.data);
    });
  });
  describe('signIn', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { token: 'abc' } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.signIn('a@b.com', 'pass');
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/signin$/), { email: 'a@b.com', password: 'pass' });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('logout', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { ok: true } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.logout('1');
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/logout$/), { clientId: '1' });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getPreferences', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: { theme: 'dark' } };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getPreferences('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/preferences\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('savePreference', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { ok: true } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.savePreference({ theme: 'light' });
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/preferences$/), { theme: 'light' });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getPrices', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2, 3] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getPrices();
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/trades\/prices$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('addToWatchlist', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { ok: true } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.addToWatchlist('1', '2');
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/trades\/watchlist$/), { clientId: '1', instrumentId: '2' });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('removeFromWatchlist', () => {
    it('should call axios.delete and return data', async () => {
      const mockResponse = { data: { ok: true } };
      spyOn(axios, 'delete').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.removeFromWatchlist('1', '2');
      expect(axios.delete).toHaveBeenCalledWith(jasmine.stringMatching(/\/trades\/watchlist\/1\/2$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getOrders', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getOrders();
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/orders$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getOrdersByClientId', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getOrdersByClientId('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/history\/orders\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getHoldingsByQuery', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getHoldingsByQuery('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/portfolio\/holdings\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getTrades', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getTrades();
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/trades$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('addTrade', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { id: 1 } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.addTrade({ foo: 'bar' });
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/trades\/trade$/), { foo: 'bar' });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getPortfolioSummary', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: { total: 100 } };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getPortfolioSummary('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/portfolio\/summary\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getProfileStats', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: { score: 10 } };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getProfileStats('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/profile\/stats\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('createPaypalPayment', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { paymentId: 'abc' } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.createPaypalPayment(10);
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/paypal\/create-payment\?amount=10$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('executePaypalPayment', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: { ok: true } };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.executePaypalPayment('p', 'pid', 'cid');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/paypal\/execute-payment$/), { params: { paymentId: 'p', PayerID: 'pid', clientId: 'cid' } });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('logActivity', () => {
    it('should call axios.post and return data', async () => {
      const mockResponse = { data: { ok: true } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.logActivity({ foo: 'bar' });
      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/activity$/), { foo: 'bar' });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getClientActivities', () => {
    it('should call axios.get and return data', async () => {
      const mockResponse = { data: [1, 2] };
      spyOn(axios, 'get').and.returnValue(Promise.resolve(mockResponse));
      const result = await springService.getClientActivities('1');
      expect(axios.get).toHaveBeenCalledWith(jasmine.stringMatching(/\/activity\/1$/));
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('error handling', () => {
    it('should throw handled error for axios error with response', async () => {
      const error = { response: { status: 400, data: { error: 'fail' }, headers: {}, statusText: 'Bad' } };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.getUsersByEmail('a@b.com');
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(400);
        expect(e.message).toBe('fail');
      }
    });
    it('should throw handled error for axios error without response', async () => {
      const error = { message: 'network fail' };
      spyOn(axios, 'get').and.returnValue(Promise.reject(error));
      try {
        await springService.getUsersByEmail('a@b.com');
        fail('should throw');
      } catch (e) {
        expect(e.status).toBe(500);
        expect(e.message).toBe('network fail');
      }
    });
  });

});
