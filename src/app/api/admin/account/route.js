import bcrypt from 'bcryptjs';
import { z } from 'zod';
import User from '@/models/User';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { startSession } from '@/lib/auth';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80),
  currentPassword: z.string().max(200).optional().default(''),
  newPassword: z.union([z.literal(''), z.string().min(8, 'Use at least 8 characters for the new password').max(200)]).optional().default(''),
});

// Any signed-in user can update their own name and password.
export const PUT = handler(async ({ request, user }) => {
  const data = schema.parse(await readJson(request));
  const me = await User.findById(user._id);
  if (!me) throw new ApiError(404, 'Account not found.');

  me.name = data.name;
  if (data.newPassword) {
    const valid = await bcrypt.compare(data.currentPassword, me.passwordHash);
    if (!valid) throw new ApiError(400, 'Your current password is not correct.');
    me.passwordHash = await bcrypt.hash(data.newPassword, 12);
  }
  await me.save();
  await startSession(me); // refresh the name stored in the session

  return ok({ user: { name: me.name, email: me.email, role: me.role } });
});
