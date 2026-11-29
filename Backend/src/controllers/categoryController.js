const prisma = require('../config/prisma');
const { success } = require('../utils/apiResponse');
const { NotFoundError, ForbiddenError } = require('../utils/customErrors');

async function findOwnedCategory(id, userId) {
  const cat = await prisma.category.findUnique({ where: { id } });
  if (!cat) throw new NotFoundError('Category');
  if (cat.userId !== userId) throw new ForbiddenError();
  return cat;
}

// POST /categories
async function createCategory(req, res, next) {
  try {
    const { name, color, icon } = req.body;
    const category = await prisma.category.create({
      data: { userId: req.user.id, name, color: color || '#6750A4', icon: icon || null },
    });
    return success(res, { category }, 'Category created', 201);
  } catch (err) { next(err); }
}

// GET /categories
async function getCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      where:   { userId: req.user.id },
      orderBy: { name: 'asc' },
      include: { _count: { select: { tasks: true } } },
    });
    return success(res, { categories }, 'Categories retrieved');
  } catch (err) { next(err); }
}

// PATCH /categories/:id
async function updateCategory(req, res, next) {
  try {
    await findOwnedCategory(req.params.id, req.user.id);
    const { name, color, icon } = req.body;
    const updateData = {};
    if (name  !== undefined) updateData.name  = name;
    if (color !== undefined) updateData.color = color;
    if (icon  !== undefined) updateData.icon  = icon;

    const category = await prisma.category.update({ where: { id: req.params.id }, data: updateData });
    return success(res, { category }, 'Category updated');
  } catch (err) { next(err); }
}

// DELETE /categories/:id
// Tasks with this category get categoryId set to null (SetNull cascade)
async function deleteCategory(req, res, next) {
  try {
    await findOwnedCategory(req.params.id, req.user.id);
    await prisma.category.delete({ where: { id: req.params.id } });
    return success(res, null, 'Category deleted');
  } catch (err) { next(err); }
}

module.exports = { createCategory, getCategories, updateCategory, deleteCategory };
