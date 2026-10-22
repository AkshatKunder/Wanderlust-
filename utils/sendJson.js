function sendData(res, data, status = 200) {
  return res.status(status).json({ data });
}

function sendError(res, status, message) {
  return res.status(status).json({ error: { message } });
}

module.exports = { sendData, sendError };
