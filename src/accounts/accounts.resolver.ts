import { Resolver, Mutation, Query, Args, Context, ObjectType, Field } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { Account } from './schemas/account.schema';
import { RegisterInput, LoginInput } from './dto/inputs.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';

@ObjectType()
export class AuthResponse {
  @Field()
  token: string;

  @Field(() => Account)
  account: Account;
}

@Resolver(() => Account)
export class AccountsResolver {
  constructor(private accountsService: AccountsService) {}

  @Mutation(() => AuthResponse)
  async register(@Args('input') input: RegisterInput): Promise<AuthResponse> {
    return this.accountsService.register(input);
  }

  @Mutation(() => AuthResponse)
  async login(@Args('input') input: LoginInput): Promise<AuthResponse> {
    return this.accountsService.login(input);
  }

  @Query(() => Account)
  @UseGuards(GqlAuthGuard)
  async me(@Context() context): Promise<Account> {
    return context.req.user;
  }
}