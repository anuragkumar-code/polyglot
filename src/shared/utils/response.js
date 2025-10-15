function successResponse(res, data, message = 'Success', status = 200) {
  return res.status(status).json({
    success: true,
    message,
    data
  });
}

function errorResponse(res, message, status = 500, data = null) {
  return res.status(status).json({
    success: false,
    error: message,
    ...(data && { data })
  });
}

module.exports = {
  successResponse,
  errorResponse
};