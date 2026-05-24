import { supabase } from "./supabase";

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;

  // Insert profile with initial tokens
  if (data.user) {
    await supabase.from("profiles").insert({
      id: data.user.id,
      email: data.user.email,
      plan: "free",
      tokens: 40,
    });
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data;
}

export async function deductTokens(userId: string, amount: number): Promise<number> {
  const { data, error } = await supabase.rpc("deduct_tokens", {
    user_id: userId,
    amount,
  });

  if (error) throw error;
  return data as number;
}

export async function addTokens(userId: string, amount: number): Promise<number> {
  const { data, error } = await supabase.rpc("add_tokens", {
    user_id: userId,
    amount,
  });

  if (error) throw error;
  return data as number;
}

export async function recordGamePlay(params: {
  userId: string;
  puzzleId: string;
  theme: string;
  questionsAsked: number;
  l1: number;
  l3: number;
  l4: number;
  solved: boolean;
}) {
  return supabase.from("game_history").insert({
    user_id: params.userId,
    puzzle_id: params.puzzleId,
    theme: params.theme,
    questions_asked: params.questionsAsked,
    cache_hits_l1: params.l1,
    cache_hits_l3: params.l3,
    cache_hits_l4: params.l4,
    was_solved: params.solved,
  });
}
