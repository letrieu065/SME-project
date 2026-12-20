import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authorize, checkResourceOwnership } from '../src/middleware/rbac.middleware';
import { authenticate } from '../src/middleware/auth.middleware';
import { AppError } from '../src/utils/app-error.util';

const createMockReq = (overrides: Record<string, any> = {}) => ({
  headers: {},
  params: {},
  ...overrides,
});

describe('RBAC Middleware (authorize & checkResourceOwnership)', () => {
  it('authorize() returns 401 when req.user is missing', () => {
    const req = createMockReq();
    let capturedErr: any;
    authorize(['ADMIN'])(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 401);
  });

  it('authorize() returns 403 when user lacks required role', () => {
    const req = createMockReq({ user: { sub: 'NV001', roles: ['EMPLOYEE'] } });
    let capturedErr: any;
    authorize(['HR', 'ADMIN'])(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 403);
  });

  it('authorize() calls next() with no error when user has allowed role', () => {
    const req = createMockReq({ user: { sub: 'NV001', roles: ['HR'] } });
    let capturedErr: any = 'not-called';
    authorize(['HR', 'ADMIN'])(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.equal(capturedErr, undefined);
  });

  it('checkResourceOwnership() blocks IDOR when EMPLOYEE accesses another employee resource', () => {
    const req = createMockReq({
      user: { sub: 'NV001', roles: ['EMPLOYEE'] },
      params: { maNV: 'NV002' },
    });
    let capturedErr: any;
    checkResourceOwnership((r) => r.params.maNV as string)(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 403);
  });

  it('checkResourceOwnership() allows EMPLOYEE to access own resource', () => {
    const req = createMockReq({
      user: { sub: 'NV001', roles: ['EMPLOYEE'] },
      params: { maNV: 'NV001' },
    });
    let capturedErr: any = 'not-called';
    checkResourceOwnership((r) => r.params.maNV as string)(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.equal(capturedErr, undefined);
  });

  it('checkResourceOwnership() allows HR/ADMIN to access any employee resource', () => {
    const req = createMockReq({
      user: { sub: 'NV_HR', roles: ['HR'] },
      params: { maNV: 'NV002' },
    });
    let capturedErr: any = 'not-called';
    checkResourceOwnership((r) => r.params.maNV as string)(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.equal(capturedErr, undefined);
  });
});

describe('Auth Middleware (authenticate)', () => {
  it('returns 401 when Authorization header is missing', async () => {
    const req = createMockReq();
    let capturedErr: any;
    await authenticate(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 401);
  });

  it('returns 401 when Authorization header is not Bearer format', async () => {
    const req = createMockReq({ headers: { authorization: 'Basic abc123' } });
    let capturedErr: any;
    await authenticate(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 401);
  });

  it('returns 401 when JWT token is expired', async () => {
    const prevSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-secret-key';
    const expiredToken = jwt.sign({ sub: 'NV001', roles: ['EMPLOYEE'] }, 'test-secret-key', {
      expiresIn: -10,
    });
    const req = createMockReq({ headers: { authorization: `Bearer ${expiredToken}` } });
    let capturedErr: any;
    await authenticate(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    process.env.JWT_SECRET = prevSecret;
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 401);
  });

  it('returns 401 when JWT token does not contain the persistent token version', async () => {
    const prevSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-secret-key';
    const token = jwt.sign({ sub: 'NV001', roles: ['EMPLOYEE'] }, 'test-secret-key', {
      expiresIn: 60,
    });
    const req = createMockReq({ headers: { authorization: `Bearer ${token}` } });
    let capturedErr: any;
    await authenticate(req as any, {} as any, (err?: any) => {
      capturedErr = err;
    });
    process.env.JWT_SECRET = prevSecret;
    assert.ok(capturedErr instanceof AppError);
    assert.equal(capturedErr.statusCode, 401);
  });
});
