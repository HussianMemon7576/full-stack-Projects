import type mongoose from "mongoose";
import { createSession, updateRefreshTokenSession } from "../dao/session.opretion.js";
import { generateAccessToken, generateRefreshToken } from "./generateToken.js";
import crypto from "node:crypto"
import { ApiError } from "./ApiError.js";

export async function RefreshandAccessToken(userid: mongoose.Schema.Types.ObjectId,ip?: string,user_agent?: string,oldRefreshTokenhash?: string) {

  const refreshToken = generateRefreshToken(userid);

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const sessionModel = oldRefreshTokenhash
    ? await updateRefreshTokenSession(
        userid,
        oldRefreshTokenhash,
        refreshTokenHash
      )
    : await createSession(
        refreshTokenHash,
        ip!,
        user_agent!,
        userid
      );

  const accessToken = generateAccessToken(userid, sessionModel._id);

  return { refreshToken, accessToken, refreshTokenHash };
}
