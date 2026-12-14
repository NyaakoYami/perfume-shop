const stats = require("../models/statsModel");

const overview = async (req, res) => {
  const [totals, by_status, by_month, top_products] = await Promise.all([
    stats.totals(), stats.byStatus(), stats.revenueByMonth(6), stats.topProducts(5)]);
  res.json({ success: true, data: { totals, by_status, by_month, top_products } });
};

module.exports = { overview };
