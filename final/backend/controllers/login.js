import { LoginService } from '../services/login.js';
import { loginLimiter } from '../middlewares/rate_limit_middleware.js';

export function login(app) {
  app.post('/login', loginLimiter, async (req, res) => {
    const result = await LoginService.login(req.body);
    res.send(result);
  });
}
