import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('douyin-login')
  douyinLogin(@Body() body: { code?: string; anonymousCode?: string }) {
    return this.auth.douyinLogin(body || {});
  }

  @Post('dev-login')
  devLogin(@Body() body: { clientId?: string }) {
    return this.auth.devLogin(body || {});
  }
}
