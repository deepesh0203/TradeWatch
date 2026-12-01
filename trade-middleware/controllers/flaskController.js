const flaskService = require("../services/flaskService");

const recommend = async (data) => {
  return await flaskService.recommend(data);
};

module.exports = { recommend };
