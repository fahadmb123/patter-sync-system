import { zodResolver } from '@hookform/resolvers/zod';
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type UseFormReturn,
} from 'react-hook-form';

export function useAuthForm<TValues extends FieldValues>(
  schema: Parameters<typeof zodResolver>[0],
  defaultValues: DefaultValues<TValues>,
): UseFormReturn<TValues> {
  return useForm<TValues>({
    resolver: zodResolver(schema) as never,
    defaultValues,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });
}
