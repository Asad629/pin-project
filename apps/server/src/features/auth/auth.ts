import { validate } from "@/middleware/validate";
import Boom from "@hapi/boom";
import {
  checkEmailRequestSchema,
  confirmPasswordResetRequestSchema,
  emailRequestSchema,
  loginWithEmailRequestSchema,
  logoutRequestSchema,
  refreshTokenRequestSchema,
  registerUserRequestSchema,
  selectTenantRequestSchema,
  switchTenantRequestSchema,
  verifyResetTokenRequestSchema,
} from "@pin/contracts/auth";
import express from "express";

import {
  authenticatedRouteLimiter,
  loginLimiter,
  otpLimiter,
  passwordResetLimiter,
} from "@/middleware/rateLimiter";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import * as authService from "./auth.service";

const router = express.Router();

router
  .post(
    "/check-email",
    otpLimiter,
    validate({
      body: checkEmailRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const result = await authService.checkEmail(
        req.body.email,
        req.body.sendOTP ?? false,
      );
      res.json({ data: result });
    }),
  )
  .post(
    "/register",
    authenticatedRouteLimiter,
    authenticate,
    requirePermission("users.write"),
    validate({
      body: registerUserRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const result = await authService.registerUser(req.body.user, req.audit!);
      res.json({ data: result });
    }),
  )
  .post(
    "/login/email",
    loginLimiter,
    validate({
      body: loginWithEmailRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const { email, password } = req.body;
      const result = await authService.loginWithEmail(email, password);
      res.json({ data: result });
    }),
  )
  .post(
    "/select-tenant",
    loginLimiter,
    validate({
      body: selectTenantRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const { selectionToken, tenantId } = req.body;
      const result = await authService.selectTenant(selectionToken, tenantId);
      res.json({ data: result });
    }),
  )
  .get(
    "/facilities",
    authenticatedRouteLimiter,
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;

      if (!userId) {
        throw Boom.unauthorized("Invalid token");
      }

      const result = await authService.listAvailableFacilities(userId);
      res.json({ data: result });
    }),
  )
  .post(
    "/switch-tenant",
    authenticatedRouteLimiter,
    authenticate,
    validate({
      body: switchTenantRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;

      if (!userId) {
        throw Boom.unauthorized("Invalid token");
      }

      const { refreshToken, tenantId } = req.body;
      const result = await authService.switchTenant(
        userId,
        refreshToken,
        tenantId,
      );
      res.json({ data: result });
    }),
  )
  .post(
    "/reset-password/init",
    passwordResetLimiter,
    validate({
      body: emailRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const result = await authService.initiatePasswordReset(req.body.email);
      res.json({ data: result });
    }),
  )
  .post(
    "/reset-password/verify",
    passwordResetLimiter,
    validate({
      body: verifyResetTokenRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const { email, resetToken } = req.body;
      const result = await authService.verifyResetToken(email, resetToken);
      res.json({ data: result });
    }),
  )
  .post(
    "/reset-password/confirm",
    passwordResetLimiter,
    validate({
      body: confirmPasswordResetRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const { email, newPassword, resetToken } = req.body;
      const result = await authService.confirmPasswordReset(
        email,
        newPassword,
        resetToken,
      );
      res.json({ data: result });
    }),
  )
  .post(
    "/refresh",
    validate({
      body: refreshTokenRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const result = await authService.refreshTokens(req.body.refreshToken);
      res.json({ data: result });
    }),
  )
  .get(
    "/me",
    authenticatedRouteLimiter,
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;

      if (!userId) {
        throw Boom.unauthorized("Invalid token");
      }

      const result = await authService.getCurrentUser(userId);
      res.json({ data: result });
    }),
  )
  .post(
    "/logout",
    validate({
      body: logoutRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const result = await authService.logout(
        req.body.refreshToken,
        req.body.accessToken,
      );
      res.json({ data: result });
    }),
  )
  .post(
    "/resend-welcome-email/:userId",
    authenticatedRouteLimiter,
    authenticate,
    requirePermission("users.write"),
    asyncHandler(async (req, res) => {
      const result = await authService.resendWelcomeEmail(req.params.userId);
      res.json({ data: result });
    }),
  );

export default router;
