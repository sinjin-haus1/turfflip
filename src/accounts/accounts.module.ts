import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MongooseModule } from '@nestjs/mongoose';
import { AccountsService } from './accounts.service';
import { AccountsResolver } from './accounts.resolver';
import { Account, AccountSchema } from './schemas/account.schema';
import { JwtStrategy } from './jwt.strategy';
import { JWT_SECRET } from '../common/constants';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Account.name, schema: AccountSchema }]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  providers: [AccountsService, AccountsResolver, JwtStrategy],
  exports: [AccountsService, JwtModule],
})
export class AccountsModule {}