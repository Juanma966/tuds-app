import { UserTypeService } from '../services/userType.js';
import { checkForRole } from '../middlewares/authorization_middleware.js';

export function userType(app) {
  app.get('/user-type', checkForRole('admin'), async (req, res) => {
    const data = await UserTypeService.get(req.query);
    res.send(data);
  });

  app.get('/user-type/:id', checkForRole('admin'), async (req, res) => {
    const data = await UserTypeService.getById(req.params.id);
    res.send(data);
  });

  app.post('/user-type', checkForRole('admin'), async (req, res) => {
    const data = await UserTypeService.create(req.body);
    res.status(201).send(data);
  });

  app.patch('/user-type/:id', checkForRole('admin'), async (req, res) => {
    const data = await UserTypeService.update(req.params.id, req.body);
    res.send(data);
  });

  app.delete('/user-type/:id', checkForRole('admin'), async (req, res) => {
    await UserTypeService.delete(req.params.id);
    res.status(204).send();
  });
}
