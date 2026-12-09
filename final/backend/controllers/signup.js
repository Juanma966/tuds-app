import { LoginService } from '../services/login.js';
import { UserService } from '../services/user.js';

export function signup(app) {
  app.post('/signup', async (req, res) => {
    const { password, ...userData } = req.body;
    const user = await UserService.create({ ...userData, password });
    const result = await LoginService.login({
      username: user.username,
      password,
    });
    res.status(201).send(result);
  });
}
