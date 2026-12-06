import db from './db.js';

const addVolunteer = async (userId, projectId) => {
    const result = await db.query(`
        INSERT INTO public.project_volunteer (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
    `, [userId, projectId]);
    return result.rowCount > 0;
};

const removeVolunteer = async (userId, projectId) => {
    const result = await db.query(`
        DELETE FROM public.project_volunteer WHERE user_id = $1 AND project_id = $2
    `, [userId, projectId]);
    return result.rowCount > 0;
};

const isVolunteering = async (userId, projectId) => {
    const result = await db.query(`
        SELECT 1 FROM public.project_volunteer WHERE user_id = $1 AND project_id = $2
    `, [userId, projectId]);
    return result.rows.length > 0;
};

const getVolunteerProjects = async (userId) => {
    const result = await db.query(`
        SELECT p.project_id, p.title
        FROM public.project_volunteer AS v
        JOIN public.project AS p ON p.project_id = v.project_id
        WHERE v.user_id = $1
        ORDER BY p.date, p.project_id
    `, [userId]);
    return result.rows;
};

export { addVolunteer, removeVolunteer, isVolunteering, getVolunteerProjects };
