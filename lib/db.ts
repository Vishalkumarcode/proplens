import {PrismaClient} from '@prisma/client';
const current=globalThis as typeof globalThis&{propLensDb?:PrismaClient};
export const db=current.propLensDb??new PrismaClient();
if(process.env.NODE_ENV!=='production') current.propLensDb=db;
