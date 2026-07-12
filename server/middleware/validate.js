const { validationResult } = require('express-validator');
const { createError } = require('../utils/helpers');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return next(createError(400, messages.join(', ')));
  }
  next();
};

module.exports = validate;
