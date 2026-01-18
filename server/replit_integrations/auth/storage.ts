import { authUsers, type AuthUser, type UpsertAuthUser } from "@shared/models/auth";
import { db } from "../../db";
import { eq } from "drizzle-orm";

// Interface for auth storage operations
// (IMPORTANT) These user operations are mandatory for Replit Auth.
export interface IAuthStorage {
  getUser(id: string): Promise<AuthUser | undefined>;
  upsertUser(user: UpsertAuthUser): Promise<AuthUser>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<AuthUser | undefined> {
    const [user] = await db.select().from(authUsers).where(eq(authUsers.id, id));
    return user;
  }

  async upsertUser(userData: UpsertAuthUser): Promise<AuthUser> {
    // First try to find by id, then by email to handle edge cases
    const existingById = userData.id ? await db.select().from(authUsers).where(eq(authUsers.id, userData.id)) : [];
    const existingByEmail = userData.email ? await db.select().from(authUsers).where(eq(authUsers.email, userData.email)) : [];
    
    if (existingById.length > 0) {
      // Update existing user by id
      const [user] = await db
        .update(authUsers)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(authUsers.id, userData.id!))
        .returning();
      return user;
    } else if (existingByEmail.length > 0) {
      // Update existing user by email (link to new id)
      const [user] = await db
        .update(authUsers)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(authUsers.email, userData.email!))
        .returning();
      return user;
    } else {
      // Insert new user
      const [user] = await db
        .insert(authUsers)
        .values(userData)
        .returning();
      return user;
    }
  }
}

export const authStorage = new AuthStorage();
