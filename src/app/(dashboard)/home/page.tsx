'use client';

import React from 'react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import UserProfile from '@/components/common/UserProfile';
import { Box, Typography, Container } from '@mui/material';

export default function Page() {
  return (
    <ProtectedRoute>
      <Container maxWidth='md'>
        <Box sx={{ py: 4 }}>
          <Typography variant='h3' component='h1' gutterBottom align='center'>
            Welcome to AutoBudd Dashboard
          </Typography>
          <Typography variant='body1' align='center' color='text.secondary' sx={{ mb: 4 }}>
            Your one-stop solution for all your car service needs
          </Typography>
          <UserProfile />
        </Box>
      </Container>
    </ProtectedRoute>
  );
}
