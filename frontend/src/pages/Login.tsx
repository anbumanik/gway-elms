import {
  ErrorOutlineRounded,
  LockPersonRounded,
  LoginRounded,
  VisibilityOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';
import {
  Alert,
  Box,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { useFormik } from 'formik';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import { forgotPasswordRequest, loginRequest } from '../redux/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';
import type { LoginValues } from '../types';

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),

  password: Yup.string()
    .min(6, 'Password must contain at least 6 characters')
    .required('Password is required'),
});

function Login() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, forgotPasswordLoading, error } = useAppSelector(
    (state) => state.auth,
  );

  const formik = useFormik<LoginValues>({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: (values) => {
      const onSuccess = () => navigate('/dashboard');

      dispatch(
        loginRequest({
          values: { email: values.email.trim(), password: values.password },
          onSuccess,
        }),
      );
    },
  });

  const forgotPasswordFormik = useFormik<{ email: string }>({
    initialValues: { email: '' },
    validationSchema: Yup.object({
      email: Yup.string()
        .trim()
        .email('Please enter a valid email address')
        .required('Email is required'),
    }),
    onSubmit: (values) => {
      dispatch(
        forgotPasswordRequest({
          values: { email: values.email.trim() },
          onSuccess: () => setForgotPasswordOpen(false),
        }),
      );
    },
  });

  const openForgotPassword = () => {
    forgotPasswordFormik.setFieldValue('email', formik.values.email);
    setForgotPasswordOpen(true);
  };

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: isDark
          ? `linear-gradient(135deg, ${BLUE_PALETTE[950]} 0%, ${BLUE_PALETTE[900]} 55%, ${BLUE_PALETTE[800]} 100%)`
          : `linear-gradient(135deg, ${BLUE_PALETTE[50]} 0%, ${BLUE_PALETTE[100]} 50%, ${BLUE_PALETTE[200]} 100%)`,
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 400,
          borderRadius: 3,
          border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
          boxShadow: '0 14px 34px rgba(0, 20, 51, 0.2)',
        }}
      >
        <CardContent sx={{ p: 3.5 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              mb: 3,
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2.5,
                bgcolor: BLUE_PALETTE[500],
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 1.25,
                boxShadow: '0 8px 18px rgba(0, 102, 255, 0.28)',
              }}
            >
              <LockPersonRounded />
            </Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: 'text.primary',
                fontSize: '1.4rem',
                letterSpacing: '-0.02em',
              }}
            >
              ELMS
            </Typography>
          </Box>

          {error && (
            <Alert
              severity="error"
              icon={<ErrorOutlineRounded fontSize="small" sx={{ color: '#DC2626' }} />}
              sx={{
                mb: 2.5,
                fontSize: '0.82rem',
                bgcolor: '#FEF2F2',
                color: '#991B1B',
                border: '1px solid #FECACA',
              }}
            >
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={formik.handleSubmit}>
            <Stack spacing={2.2}>
              <Input
                label="Email Address"
                name="email"
                type="email"
                placeholder="Enter the Email"
                required
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.email && formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />

              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(
                  formik.touched.password && formik.errors.password,
                )}
                helperText={formik.touched.password && formik.errors.password}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePassword}
                          edge="end"
                          type="button"
                          size="small"
                          sx={{
                            color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[700],
                          }}
                        >
                          {showPassword ? (
                            <VisibilityOffRounded fontSize="small" />
                          ) : (
                            <VisibilityRounded fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  type="button"
                  variant="text"
                  color="secondary"
                  onClick={openForgotPassword}
                  sx={{ minWidth: 0, px: 0 }}
                >
                  Forgot password?
                </Button>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                loading={loading}
                startIcon={!loading ? <LoginRounded fontSize="small" /> : undefined}
                sx={{ mt: 0.5, py: 1.1, fontSize: '0.9rem', fontWeight: 600 }}
              >
                Sign In
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <Modal
        open={forgotPasswordOpen}
        onClose={() => setForgotPasswordOpen(false)}
        title="Forgot password"
      >
        <Box
          component="form"
          onSubmit={forgotPasswordFormik.handleSubmit}
          sx={{ pt: 1 }}
        >
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Enter your employee email. An administrator will review your
              temporary password request.
            </Typography>
            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              value={forgotPasswordFormik.values.email}
              onChange={forgotPasswordFormik.handleChange}
              onBlur={forgotPasswordFormik.handleBlur}
              error={Boolean(
                forgotPasswordFormik.touched.email &&
                forgotPasswordFormik.errors.email,
              )}
              helperText={
                forgotPasswordFormik.touched.email &&
                forgotPasswordFormik.errors.email
              }
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button
                type="button"
                color="secondary"
                variant="outlined"
                onClick={() => setForgotPasswordOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                loading={forgotPasswordLoading}
              >
                Send request
              </Button>
            </Box>
          </Stack>
        </Box>
      </Modal>
    </Box>
  );
}

export default Login;
