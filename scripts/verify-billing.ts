import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';

async function main() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  await app.init();
  await app.listen(4010);
  console.log('VERIFY_READY');

  const fs = require('fs');
  const schema = fs.readFileSync('src/schema.gql', 'utf8');
  console.log('SCHEMA_HAS_BILLING=' + schema.includes('createCheckoutSession'));
  console.log('SCHEMA_HAS_PLANS=' + schema.includes('plans('));
  console.log('SCHEMA_HAS_QUOTA=' + schema.includes('myQuota'));
  console.log('SCHEMA_HAS_PLAN_TIER=' + schema.includes('PlanTier'));

  const res = await fetch('http://localhost:4010/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: '{ plans { tier name priceMonthly monthlyVideoQuota seats autoPosting apiAccess features } }',
    }),
  });
  const json: any = await res.json();
  console.log('PLANS_RESULT=' + JSON.stringify(json.data));

  // Register an account and exercise the quota + local checkout flow end to end
  const email = `verify_${Date.now()}@turfflip.test`;
  const reg = await fetch('http://localhost:4010/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: `mutation { register(input: { email: "${email}", password: "Passw0rd!", businessName: "Verify Turf Co", turfSpecialty: "residential" }) { token account { _id email } } }`,
    }),
  });
  const regJson: any = await reg.json();
  console.log('REGISTER_OK=' + !!regJson.data?.register?.token);

  const token = regJson.data?.register?.token;
  const authHeaders = { 'content-type': 'application/json', authorization: `Bearer ${token}` };

  const quota = await fetch('http://localhost:4010/graphql', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ query: '{ myQuota { allowed used limit tier } }' }),
  });
  console.log('QUOTA_RESULT=' + JSON.stringify((await quota.json()).data));

  const checkout = await fetch('http://localhost:4010/graphql', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ query: 'mutation { createCheckoutSession(tier: PRO) { url sessionId } }' }),
  });
  console.log('CHECKOUT_RESULT=' + JSON.stringify((await checkout.json()).data));

  const sub = await fetch('http://localhost:4010/graphql', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ query: '{ mySubscription { tier active status } }' }),
  });
  console.log('SUBSCRIPTION_RESULT=' + JSON.stringify((await sub.json()).data));

  await app.close();
  process.exit(0);
}

main().catch((e) => {
  console.error('E2E_ERROR', e && e.message ? e.message : e);
  process.exit(1);
});
