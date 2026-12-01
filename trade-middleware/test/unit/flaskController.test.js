const flaskController = require('../../controllers/flaskController');
const flaskService = require('../../services/flaskService');

describe('flaskController', () => {
  describe('recommend', () => {
    it('should call flaskService.recommend with data and return the result', async () => {
      const mockData = { foo: 'bar' };
      const mockResult = { result: 'ok' };
      spyOn(flaskService, 'recommend').and.returnValue(Promise.resolve(mockResult));
      const result = await flaskController.recommend(mockData);
      expect(flaskService.recommend).toHaveBeenCalledWith(mockData);
      expect(result).toEqual(mockResult);
    });
  });
});
