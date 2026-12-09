import { UserService } from '../services/user.js';
import { checkForRole } from '../middlewares/authorization_middleware.js';

function sanitize(user) {
  return {
    _id: user._id,
    uuid: user.uuid,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    roles: user.roles,
    userType: user.userType,
    status: user.status,
  };
}

export function user(app) {
  app.get('/user', checkForRole('admin'), async (req, res) => {
    const result = await UserService.get(req.query);
    const sanitized = result.data.map(sanitize);
    res.send({ ...result, data: sanitized });
  });

  app.get('/user/:uuid', checkForRole('admin'), async (req, res) => {
    const user = await UserService.getByUuid(req.params.uuid);
    res.send(sanitize(user));
  });

  app.post('/user', checkForRole('admin'), async (req, res) => {
    const { password, ...userData } = req.body;
    const user = await UserService.create({ ...userData, password });
    res.status(201).send(user);
  });

  app.delete('/user/:uuid', checkForRole('admin'), async (req, res) => {
    await UserService.deleteByUuid(req.params.uuid);
    res.status(204).send();
  });

  app.patch('/user/:uuid', checkForRole('admin'), async (req, res) => {
    await UserService.updateByUuid(req.params.uuid, req.body);
    res.status(204).send();
  });
}
