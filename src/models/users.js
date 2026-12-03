import bcrypt from 'bcrypt';
import db from './db.js';

const createUser = async (name, email, passwordHash) => {
    const result = await db.query(
        `INSERT INTO public.users (name, email, password_hash, role_id)
         SELECT $1, $2, $3, role_id
         FROM public.roles
         WHERE role_name = $4
         RETURNING user_id`,
        [name, email, passwordHash, 'user']
    );

    if (result.rowCount === 0) throw new Error('The default user role is missing.');
    return result.rows[0].user_id;
};

const findUserByEmail = async (email) => {
    const result = await db.query(
        `SELECT u.user_id, u.name, u.email, u.password_hash, r.role_name
         FROM public.users AS u
         JOIN public.roles AS r ON r.role_id = u.role_id
         WHERE u.email = $1`,
        [email]
    );
    return result.rows[0] ?? null;
};

const verifyPassword = (password, passwordHash) => bcrypt.compare(password, passwordHash);

const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.password_hash))) return null;

    const { user_id, name, role_name } = user;
    return { user_id, name, email: user.email, role_name };
};

export { createUser, authenticateUser };
