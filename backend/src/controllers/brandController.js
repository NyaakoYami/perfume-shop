const brands = require("../models/brandModel");

const listPublic = async (req, res) => {
  res.json({ success: true, data: await brands.listPublic() });
};

module.exports = { listPublic };
