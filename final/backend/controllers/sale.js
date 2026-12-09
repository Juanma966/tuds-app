import { SaleService } from '../services/sale.js';
import { checkForRole } from '../middlewares/authorization_middleware.js';

export function sale(app) {
  app.get('/sale', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await SaleService.get(req.query);
    res.send(data);
  });

  app.get('/sale/stats', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await SaleService.getStats();
    res.send(data);
  });

  app.get('/sale/:id', checkForRole('admin', 'vendedor'), async (req, res) => {
    const data = await SaleService.getById(req.params.id);
    res.send(data);
  });

  app.post('/sale', checkForRole('admin', 'vendedor'), async (req, res) => {
    req.body.user = req.session.userId;
    const data = await SaleService.create(req.body);
    res.status(201).send(data);
  });

  app.delete('/sale/:id', checkForRole('admin'), async (req, res) => {
    await SaleService.delete(req.params.id);
    res.status(204).send();
  });
}
