import { CategoryService } from '../services/category.js';
import { checkForRole } from '../middlewares/authorization_middleware.js';

export function category(app) {
  app.get('/category', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await CategoryService.get(req.query);
    res.send(data);
  });

  app.get('/category/:id', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await CategoryService.getById(req.params.id);
    res.send(data);
  });

  app.post('/category', checkForRole('admin'), async (req, res) => {
    const data = await CategoryService.create(req.body);
    res.status(201).send(data);
  });

  app.patch('/category/:id', checkForRole('admin'), async (req, res) => {
    const data = await CategoryService.update(req.params.id, req.body);
    res.send(data);
  });

  app.delete('/category/:id', checkForRole('admin'), async (req, res) => {
    await CategoryService.delete(req.params.id);
    res.status(204).send();
  });
}
