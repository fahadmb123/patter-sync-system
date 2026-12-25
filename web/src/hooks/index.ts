// [hooks] Barrel exports for web/src/hooks

export { useAppRoute, type AppRoute } from './useAppRoute';
export { useAuthForm } from './useAuthForm';
export {
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useSignInMutation,
  useSignUpMutation,
  useVerifyEmailOtpMutation,
} from './useAuthMutations';
export { useCopyFeedback } from './useCopyFeedback';
export { useDownloadNotice } from './useDownloadNotice';
export { useNavbarScroll } from './useNavbarScroll';
export { useResendCooldown } from './useResendCooldown';
export { useTransientState } from './useTransientState';
