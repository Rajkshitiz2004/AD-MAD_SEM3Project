const { z } = require('zod');
const { ValidationError } = require('../utils/customErrors');

// Factory: validates req.body against a Zod schema
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    return next(new ValidationError(details));
  }
  req.body = result.data;
  next();
};

module.exports = validate;
