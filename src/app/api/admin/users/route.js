import bcrypt from 'bcryptjs';
import User from '@/models/User';
import { handler, ok, readJson } from '@/lib/api';
import { userCreateSchema } from '@/lib/validators';

export const GET = handler(
  async () => {
    const users = await User.find().select('-passwordHash').sort({ createdAt: 1 }).lean();
    return ok({ items: users });
  },
  { roles: ['admin'] }
);

export const POST = handler(
  async ({ request }) => {
    const data = userCreateSchema.parse(await readJson(request));
    const user = await User.create({
      name: data.name,
      email: data.email,
      role: data.role,
      active: data.active,
      passwordHash: await bcrypt.hash(data.password, 12),
    });
    const { passwordHash, ...item } = user.toObject();
    return ok({ item }, { status: 201 });
  },
  { roles: ['admin'] }
);
