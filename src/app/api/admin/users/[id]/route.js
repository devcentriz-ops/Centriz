import bcrypt from 'bcryptjs';
import User from '@/models/User';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { userUpdateSchema } from '@/lib/validators';

async function assertNotLastAdmin(target) {
  if (target.role !== 'admin' || !target.active) return;
  const admins = await User.countDocuments({ role: 'admin', active: true });
  if (admins <= 1) throw new ApiError(400, 'This is the only active admin. Add another admin before changing this account.');
}

export const PUT = handler(
  async ({ request, params, user }) => {
    const target = await User.findById(params.id);
    if (!target) throw new ApiError(404, 'User not found.');

    const data = userUpdateSchema.parse(await readJson(request));
    const losingAdmin = data.role !== 'admin' || !data.active;

    if (losingAdmin) {
      if (String(target._id) === user._id) throw new ApiError(400, 'You cannot remove your own admin access.');
      await assertNotLastAdmin(target);
    }

    target.name = data.name;
    target.email = data.email;
    target.role = data.role;
    target.active = data.active;
    if (data.password) target.passwordHash = await bcrypt.hash(data.password, 12);
    await target.save();

    const { passwordHash, ...item } = target.toObject();
    return ok({ item });
  },
  { roles: ['admin'] }
);

export const DELETE = handler(
  async ({ params, user }) => {
    const target = await User.findById(params.id);
    if (!target) throw new ApiError(404, 'User not found.');
    if (String(target._id) === user._id) throw new ApiError(400, 'You cannot delete your own account.');
    await assertNotLastAdmin(target);
    await target.deleteOne();
    return ok();
  },
  { roles: ['admin'] }
);
