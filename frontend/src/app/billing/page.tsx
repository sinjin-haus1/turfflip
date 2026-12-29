'use client';

import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Link from 'next/link';
import { gql, useQuery, useMutation } from '@apollo/client';

const PLANS_QUERY = gql`
  query Plans {
    plans {
      tier
      name
      priceMonthly
      monthlyVideoQuota
      seats
      features
      autoPosting
      apiAccess
    }
  }
`;

const QUOTA_QUERY = gql`
  query MyQuota {
    myQuota {
      allowed
      used
      limit
      tier
    }
  }
`;

const CHECKOUT_MUTATION = gql`
  mutation CreateCheckoutSession($tier: PlanTier!) {
    createCheckoutSession(tier: $tier) {
      url
      sessionId
    }
  }
`;

const CANCEL_MUTATION = gql`
  mutation CancelSubscription {
    cancelSubscription
  }
`;

export default function BillingPage() {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { data: plansData, loading: plansLoading } = useQuery(PLANS_QUERY);
  const { data: quotaData } = useQuery(QUOTA_QUERY);
  const [checkout, { loading: checkoutLoading }] = useMutation(CHECKOUT_MUTATION);
  const [cancel] = useMutation(CANCEL_MUTATION);

  const plans = plansData?.plans ?? [];
  const quota = quotaData?.myQuota;
  const currentTier = quota?.tier;

  const handleCheckout = async (tier: string) => {
    setError(null);
    setNotice(null);
    try {
      const { data } = await checkout({ variables: { tier } });
      const url = data?.createCheckoutSession?.url;
      if (url) {
        window.location.href = url;
      }
    } catch (e: any) {
      setError(e?.message ?? 'Could not start checkout');
    }
  };

  const handleCancel = async () => {
    setError(null);
    setNotice(null);
    try {
      await cancel();
      setNotice('Your subscription will end at the close of the current billing period.');
    } catch (e: any) {
      setError(e?.message ?? 'Could not cancel subscription');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', py: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              <Box component="span" sx={{ color: '#FF6B35' }}>Turf</Box>Flip - Billing
            </Typography>
            <Button component={Link} href="/dashboard" variant="outlined">
              Back to Dashboard
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Turn every turf job into a before/after video
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 720 }}>
          Every plan turns the drone shots you already take into vertical short-form video with turf-specific
          narration and trending captions.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {notice && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {notice}
          </Alert>
        )}

        {quota && (
          <Alert severity={quota.allowed ? 'info' : 'warning'} sx={{ mb: 3 }}>
            {quota.used} of {quota.limit} videos used this month ({quota.tier} plan).
          </Alert>
        )}

        {plansLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {plans.map((plan: any) => {
              const isCurrent = plan.tier === currentTier;
              const highlighted = plan.tier === 'PRO';
              return (
                <Grid size={{ xs: 12, md: 4 }} key={plan.tier}>
                  <Card
                    sx={{
                      height: '100%',
                      borderColor: highlighted ? '#FF6B35' : 'divider',
                      borderWidth: highlighted ? 2 : 1,
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {plan.name}
                        </Typography>
                        {highlighted && <Chip label="Most popular" color="primary" size="small" />}
                      </Box>
                      <Typography variant="h3" sx={{ fontWeight: 800, my: 2 }}>
                        ${plan.priceMonthly}
                        <Typography component="span" variant="body2" color="text.secondary">
                          {' '}
                          / month
                        </Typography>
                      </Typography>
                      <Typography color="text.secondary" sx={{ mb: 2 }}>
                        {plan.monthlyVideoQuota} videos/month - {plan.seats} seat
                        {plan.seats > 1 ? 's' : ''}
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      {plan.features.map((f: string) => (
                        <Box key={f} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                          <CheckCircleIcon sx={{ fontSize: 18, color: '#2E7D32' }} />
                          <Typography variant="body2">{f}</Typography>
                        </Box>
                      ))}
                      <Box sx={{ mt: 3 }}>
                        <Button
                          fullWidth
                          variant={highlighted ? 'contained' : 'outlined'}
                          disabled={isCurrent || checkoutLoading}
                          onClick={() => handleCheckout(plan.tier)}
                        >
                          {isCurrent ? 'Current Plan' : 'Upgrade to ' + plan.name}
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        <Box sx={{ mt: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Manage subscription
          </Typography>
          <Button variant="outlined" color="error" onClick={handleCancel}>
            Cancel subscription
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
