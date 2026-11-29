const express  = require('express');
const router   = express.Router();
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');
const { categoryCreateSchema, categoryUpdateSchema } = require('../validators/schemas');
const { createCategory, getCategories, updateCategory, deleteCategory } = require('../controllers/categoryController');

router.use(auth);
router.post('/',      validate(categoryCreateSchema),  createCategory);
router.get('/',                                        getCategories);
router.patch('/:id',  validate(categoryUpdateSchema),  updateCategory);
router.delete('/:id',                                  deleteCategory);

module.exports = router;
