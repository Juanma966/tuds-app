import { CustomerService } from '../services/customer.js';
import { checkForRole } from '../middlewares/authorization_middleware.js';

export function customer(app) {
  app.get('/customer', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await CustomerService.get(req.query);
    res.send(data);
  });

  app.get('/customer/:id', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await CustomerService.getById(req.params.id);
    res.send(data);
  });

  app.post('/customer', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await CustomerService.create(req.body);
    res.status(201).send(data);
  });

  app.patch('/customer/:id', checkForRole('admin'), async (req, res) => {
    const data = await CustomerService.update(req.params.id, req.body);
    res.send(data);
  });

  app.delete('/customer/:id', checkForRole('admin'), async (req, res) => {
    await CustomerService.delete(req.params.id);
    res.status(204).send();
  });
}
