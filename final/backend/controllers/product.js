import { ProductService } from '../services/product.js';
import { checkForRole } from '../middlewares/authorization_middleware.js';

export function product(app) {
  app.get('/product', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await ProductService.get(req.query);
    res.send(data);
  });

  app.get('/product/:id', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await ProductService.getById(req.params.id);
    res.send(data);
  });

  app.post('/product', checkForRole('admin'), async (req, res) => {
    const data = await ProductService.create(req.body);
    res.status(201).send(data);
  });

  app.patch('/product/:id', checkForRole('admin'), async (req, res) => {
    const data = await ProductService.update(req.params.id, req.body);
    res.send(data);
  });

  app.delete('/product/:id', checkForRole('admin'), async (req, res) => {
    await ProductService.delete(req.params.id);
    res.status(204).send();
  });
}
