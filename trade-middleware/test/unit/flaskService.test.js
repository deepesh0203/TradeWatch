const flaskService = require('../../services/flaskService');
const axios = require('axios');

describe('flaskService', () => {
  describe('recommend', () => {
    it('should call axios.post with correct URL and data, and return response data', async () => {
      const mockData = { foo: 'bar' };
      const mockResponse = { data: { result: 'success' } };
      spyOn(axios, 'post').and.returnValue(Promise.resolve(mockResponse));

      const result = await flaskService.recommend(mockData);

      expect(axios.post).toHaveBeenCalledWith(jasmine.stringMatching(/\/recommend$/), mockData);
      expect(result).toEqual(mockResponse.data);
    });
  });
});
