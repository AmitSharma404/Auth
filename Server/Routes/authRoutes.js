
import express from 'express';
import {redirectUrl, createuserUrl, forgotPassword, getAdminLinks, getAdminOverview, getAdminUsers, getCurrentUser, getUserUrlStats, register, resetPassword, userLogin, userLogout } from '../Controller/authController.js';
import { authenticate, optionalAuthenticate, requireAdmin } from '../Middlewares/authenticate.js';
export const authRouter = express.Router();

authRouter.post('/login',userLogin);
authRouter.post('/register',register);
authRouter.post('/forgot-password',forgotPassword);
authRouter.post('/reset-password',resetPassword);
authRouter.post('/logout',userLogout);
authRouter.get('/session',authenticate,getCurrentUser);
authRouter.get('/stats',authenticate,getUserUrlStats);
authRouter.get('/admin/overview',authenticate,requireAdmin,getAdminOverview);
authRouter.get('/admin/users',authenticate,requireAdmin,getAdminUsers);
authRouter.get('/admin/links',authenticate,requireAdmin,getAdminLinks);
authRouter.post('/',optionalAuthenticate,createuserUrl);
// authRouter.get('/geturl',getUrl)
authRouter.get('/:shortCode',redirectUrl);