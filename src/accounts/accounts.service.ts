import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Account, AccountDocument } from './schemas/account.schema';
import { RegisterInput, LoginInput } from './dto/inputs.dto';

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(Account.name) private accountModel: Model<AccountDocument>,
    private jwtService: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<{ token: string; account: Account }> {
    const existing = await this.accountModel.findOne({ email: input.email });
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);
    const account = new this.accountModel({
      ...input,
      password: hashedPassword,
    });
    await account.save();

    const token = this.jwtService.sign({ sub: account._id, email: account.email });
    return { token, account };
  }

  async login(input: LoginInput): Promise<{ token: string; account: Account }> {
    const account: any = await this.accountModel.findOne({ email: input.email });
    if (!account) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(input.password, account.password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ sub: account._id, email: account.email });
    return { token, account };
  }

  async findById(id: string): Promise<Account> {
    const result: any = await this.accountModel.findById(id).exec();
    return result;
  }

  async validateUser(payload: any): Promise<Account> {
    const result: any = await this.accountModel.findById(payload.sub).exec();
    return result;
  }
}