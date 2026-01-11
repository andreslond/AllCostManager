const Joi = require('joi');
const Logger = require('../utils/logger');
const repository = require('../repositories/inputs.repositories');

const createSchema = Joi.object({
  normalized_name: Joi.string().min(1).max(255).required(),
  unit_id: Joi.string().uuid().required(),
});

const updateSchema = Joi.object({
  normalized_name: Joi.string().min(1).max(255),
  unit_id: Joi.string().uuid(),
});

async function getAll({ page, limit }) {
  const offset = (page - 1) * limit;
  return repository.findAll({ limit, offset });
}

async function getById(id) {
  const input = await repository.findById(id);
  if (!input) {
    const error = new Error('Input not found');
    error.status = 404;
    throw error;
  }
  return input;
}

async function create(data, userId) {
  const { error, value } = createSchema.validate(data);
  if (error) {
    const err = new Error(error.details[0].message);
    err.status = 400;
    throw err;
  }

  Logger.info('InputsService.create', { userId, value });

  try {
    return await repository.create(value);
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error('Input already exists');
      conflict.status = 409;
      throw conflict;
    }
    throw err;
  }
}

async function update(id, data) {
  const { error, value } = updateSchema.validate(data);
  if (error) {
    const err = new Error(error.details[0].message);
    err.status = 400;
    throw err;
  }

  const updated = await repository.update(id, value);
  if (!updated) {
    const err = new Error('Input not found');
    err.status = 404;
    throw err;
  }

  return updated;
}

async function remove(id) {
  const deleted = await repository.remove(id);
  if (!deleted) {
    const err = new Error('Input not found');
    err.status = 404;
    throw err;
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
