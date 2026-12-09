import { client } from "./client";
import type { Credentials, User } from "../types/user";

export async function register(data: Credentials & { name: string }) {
  return (await client.post<User>("/auth/register", data)).data;
}

export async function login(data: Credentials) {
  return (await client.post<{ token: string; user: User }>("/auth/login", data)).data;
}

export async function getCurrentUser(signal?: AbortSignal) {
  return (await client.get<User>("/auth/me", { signal })).data;
}
