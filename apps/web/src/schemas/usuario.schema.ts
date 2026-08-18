import { z } from 'zod';

export const vincularUsuarioSchema = z
  .object({
    username: z.string().trim().min(3, 'Mínimo 3 caracteres').max(150),
    tempPassword: z.string().min(8, 'Mínimo 8 caracteres').max(255),
    confirmPassword: z.string().min(8, 'Mínimo 8 caracteres').max(255),
  })
  .refine((data) => data.tempPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type VincularUsuarioFormValues = z.infer<typeof vincularUsuarioSchema>;

export const vincularUsuarioDefaults: VincularUsuarioFormValues = {
  username: '',
  tempPassword: '',
  confirmPassword: '',
};

export const resetPasswordSchema = z
  .object({
    tempPassword: z.string().min(8, 'Mínimo 8 caracteres').max(255),
    confirmPassword: z.string().min(8, 'Mínimo 8 caracteres').max(255),
  })
  .refine((data) => data.tempPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const resetPasswordDefaults: ResetPasswordFormValues = {
  tempPassword: '',
  confirmPassword: '',
};
