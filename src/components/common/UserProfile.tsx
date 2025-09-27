'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Typography, Button, Card, CardContent, Avatar } from '@mui/material';
import { getInitials } from '@/utils/getInitials';

const UserProfile: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <Card sx={{ maxWidth: 400, margin: 'auto', mt: 4 }}>
      <CardContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}
            alt={`${user.firstName} ${user.lastName}`}
          >
            {getInitials(`${user.firstName} ${user.lastName}`)}
          </Avatar>

          <Typography variant='h5' component='h2'>
            {user.firstName} {user.lastName}
          </Typography>

          <Typography variant='body2' color='text.secondary'>
            {user.email}
          </Typography>

          <Typography variant='body2' color='text.secondary'>
            {user.phone}
          </Typography>

          <Typography variant='caption' color='text.secondary'>
            Member since: {new Date(user.createdAt).toLocaleDateString()}
          </Typography>

          <Button variant='outlined' color='error' onClick={logout} sx={{ mt: 2 }}>
            Logout
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UserProfile;
