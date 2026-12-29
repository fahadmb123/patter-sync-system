export interface IResetPasswordRequestDTO {
  token: string;
  password: string;
  confirmPassword: string;
}
