const service = require("../services/orderWorkflowService");
const v = require("../utils/workflowValidation");
const edits = require("../services/orderEditService");
const { orderEditBody } = require("../utils/orderEditValidation");
const { parseId } = require("../utils/catalogHelpers");

const list = async (req, res) => {
  res.json({ success: true, data: await service.list(v.orderFilters(req.query)) });
};

const detail = async (req, res) => {
  const data = await service.detail(parseId(req.params.id));
  res.json({ success: true, data });
};

const change = async (req, res) => {
  v.object(req.body, ["order_status"]);
  const status = v.choice(req.body.order_status,
    ["CONFIRMED", "PROCESSING", "SHIPPING", "DELIVERED", "COMPLETED"]);
  const data = await service.change(parseId(req.params.id), status, req.user.id);
  res.json({ success: true, data });
};

const cancel = async (req, res) => {
  v.object(req.body, ["reason"]);
  const data = await service.cancel(parseId(req.params.id), req.user,
    v.text(req.body.reason, 1000));
  res.json({ success: true, data });
};

const editItems = async (req, res) => {
  const data = await edits.edit(parseId(req.params.id), orderEditBody(req.body), req.user.id);
  res.json({ success: true, data });
};

module.exports = { list, detail, change, cancel, editItems };
